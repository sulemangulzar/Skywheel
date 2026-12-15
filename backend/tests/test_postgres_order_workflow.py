import asyncio
from decimal import Decimal
from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy import text
from sqlalchemy.ext.asyncio import async_sessionmaker
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.brands import Brand
from backend.models.categories import Category
from backend.models.order_items import OrderItem
from backend.models.order_status_history import OrderStatusHistory
from backend.models.orders import Order
from backend.models.products import Product
from backend.schemas.order import CheckoutRequest
from backend.services.order import checkout, transition

pytestmark = pytest.mark.integration


async def create_product(session, brand, name, quantity):
    result = await session.exec(select(Category).where(Category.name == "Tyres"))
    tyre_category = result.one()
    product = Product(
        code=f"TEST-{uuid4()}",
        name=name,
        cost_price=Decimal(100),
        market_price=Decimal(150),
        sell_price=Decimal(120),
        quantity=quantity,
        alert_quantity=2,
        brand_id=brand.id,
        category_id=tyre_category.id,
        is_active=True,
    )
    session.add(product)
    await session.flush()
    return product


async def create_order(session, items):
    total = sum((item.subtotal for item in items), Decimal(0))
    order = Order(
        order_number=f"SW-{uuid4().hex}",
        customer_name="Postgres Test",
        customer_phone="123456789",
        delivery_address="Test Address",
        total_amount=total,
        status="PENDING",
    )
    session.add(order)
    await session.flush()
    for item in items:
        item.order_id = order.id
        session.add(item)
    session.add(OrderStatusHistory(order_id=order.id, status="PENDING"))
    await session.commit()
    return order


@pytest.fixture
async def clean_order_tables(integration_engine):
    factory = async_sessionmaker(integration_engine, expire_on_commit=False, class_=AsyncSession)
    async with factory() as session:
        await session.execute(text(
            "TRUNCATE TABLE "
            "order_status_history, order_items, orders, "
            "product_images, tyre_specifications, products, brands "
            "CASCADE"
        ))
        await session.commit()
    yield
    async with factory() as session:
        await session.execute(text(
            "TRUNCATE TABLE "
            "order_status_history, order_items, orders, "
            "product_images, tyre_specifications, products, brands "
            "CASCADE"
        ))
        await session.commit()


@pytest.mark.asyncio
async def test_postgres_checkout_from_client_cart(integration_engine, clean_order_tables):
    factory = async_sessionmaker(integration_engine, expire_on_commit=False, class_=AsyncSession)
    async with factory() as session:
        brand = Brand(name=f"Brand-{uuid4()}")
        session.add(brand)
        await session.flush()
        product = await create_product(session, brand, "Checkout Tyre", 10)
        product_id = product.id
        before = 10
        result = await checkout(
            session,
            CheckoutRequest(
                customer_name="Postgres Customer",
                customer_phone="123456789",
                delivery_address="123 Test Street",
                items=[{"product_id": str(product.id), "qty": 3}],
            ),
        )
        session.expire_all()

        order = (await session.exec(select(Order).where(Order.id == result.id))).one()
        items = (await session.exec(select(OrderItem).where(OrderItem.order_id == order.id))).all()
        persisted_product = (await session.exec(select(Product).where(Product.id == product_id))).one()
        assert order.status == "PENDING"
        assert len(items) == 1
        assert items[0].quantity == 3
        assert persisted_product.quantity == before == 10


@pytest.mark.asyncio
async def test_postgres_approval_rejection_and_mixed_stock(integration_engine, clean_order_tables):
    factory = async_sessionmaker(integration_engine, expire_on_commit=False, class_=AsyncSession)
    async with factory() as session:
        brand = Brand(name=f"Brand-{uuid4()}")
        session.add(brand)
        await session.flush()
        product_a = await create_product(session, brand, "Approved A", 10)
        product_b = await create_product(session, brand, "Approved B", 7)

        approval_order = await create_order(
            session,
            [
                OrderItem(product_id=product_a.id, product_name=product_a.name, quantity=3,
                          unit_price=product_a.sell_price, subtotal=product_a.sell_price * 3),
                OrderItem(product_id=product_b.id, product_name=product_b.name, quantity=2,
                          unit_price=product_b.sell_price, subtotal=product_b.sell_price * 2),
            ],
        )

        approved = await transition(session, approval_order.id, "APPROVED")
        await session.refresh(product_a)
        await session.refresh(product_b)
        history = (await session.exec(
            select(OrderStatusHistory).where(OrderStatusHistory.order_id == approval_order.id)
        )).all()

        assert approved.status == "APPROVED"
        assert product_a.quantity == 7
        assert product_b.quantity == 5
        assert {entry.status for entry in history} == {"PENDING", "APPROVED"}

        rejection_order = await create_order(
            session,
            [OrderItem(
                product_id=product_a.id,
                product_name=product_a.name,
                quantity=1,
                unit_price=product_a.sell_price,
                subtotal=product_a.sell_price,
            )],
        )
        rejected = await transition(session, rejection_order.id, "REJECTED")
        await session.refresh(product_a)
        rejection_history = (await session.exec(
            select(OrderStatusHistory).where(OrderStatusHistory.order_id == rejection_order.id)
        )).all()
        assert rejected.status == "REJECTED"
        assert product_a.quantity == 7
        assert {entry.status for entry in rejection_history} == {"PENDING", "REJECTED"}

        rollback_a = await create_product(session, brand, "Rollback Sufficient", 5)
        rollback_b = await create_product(session, brand, "Rollback Insufficient", 1)
        mixed_order = await create_order(
            session,
            [
                OrderItem(product_id=rollback_a.id, product_name=rollback_a.name, quantity=2,
                          unit_price=rollback_a.sell_price, subtotal=rollback_a.sell_price * 2),
                OrderItem(product_id=rollback_b.id, product_name=rollback_b.name, quantity=3,
                          unit_price=rollback_b.sell_price, subtotal=rollback_b.sell_price * 3),
            ],
        )
        mixed_order_id = mixed_order.id
        with pytest.raises(HTTPException) as exc:
            await transition(session, mixed_order_id, "APPROVED")
        await session.refresh(rollback_a)
        await session.refresh(rollback_b)
        persisted_mixed = (await session.exec(select(Order).where(Order.id == mixed_order_id))).one()
        mixed_history = (await session.exec(
            select(OrderStatusHistory).where(OrderStatusHistory.order_id == mixed_order_id)
        )).all()

        assert exc.value.status_code == 409
        assert rollback_a.quantity == 5
        assert rollback_b.quantity == 1
        assert persisted_mixed.status == "PENDING"
        assert {entry.status for entry in mixed_history} == {"PENDING"}


@pytest.mark.asyncio
async def test_postgres_duplicate_and_simulated_history_failure(integration_engine, clean_order_tables, monkeypatch):
    factory = async_sessionmaker(integration_engine, expire_on_commit=False, class_=AsyncSession)
    async with factory() as session:
        brand = Brand(name=f"Brand-{uuid4()}")
        session.add(brand)
        await session.flush()
        product = await create_product(session, brand, "Duplicate", 5)
        product_id = product.id
        product_name = product.name
        product_price = product.sell_price
        order = await create_order(
            session,
            [OrderItem(product_id=product_id, product_name=product_name, quantity=2,
                       unit_price=product_price, subtotal=product_price * 2)],
        )

        await transition(session, order.id, "APPROVED")
        await session.refresh(product)
        assert product.quantity == 3
        with pytest.raises(HTTPException):
            await transition(session, order.id, "APPROVED")

        rejection_order = await create_order(
            session,
            [OrderItem(product_id=product_id, product_name=product_name, quantity=1,
                       unit_price=product_price, subtotal=product_price)],
        )
        rejection_order_id = rejection_order.id
        await transition(session, rejection_order_id, "REJECTED")
        with pytest.raises(HTTPException):
            await transition(session, rejection_order_id, "REJECTED")

        failing_order = await create_order(
            session,
            [OrderItem(product_id=product_id, product_name=product_name, quantity=1,
                       unit_price=product_price, subtotal=product_price)],
        )
        failing_order_id = failing_order.id

        async def fail_history(self, order_id, status):
            raise RuntimeError("simulated history failure")

        monkeypatch.setattr("backend.repositories.order_repository.OrderRepository.add_history", fail_history)
        with pytest.raises(RuntimeError):
            await transition(session, failing_order_id, "APPROVED")
        await session.refresh(product)
        persisted = (await session.exec(select(Order).where(Order.id == failing_order_id))).one()
        history = (await session.exec(
            select(OrderStatusHistory).where(OrderStatusHistory.order_id == failing_order_id)
        )).all()
        assert product.quantity == 3
        assert persisted.status == "PENDING"
        assert {entry.status for entry in history} == {"PENDING"}


@pytest.mark.asyncio
async def test_postgres_concurrent_approvals_and_shared_stock(integration_engine, clean_order_tables):
    factory = async_sessionmaker(integration_engine, expire_on_commit=False, class_=AsyncSession)
    async with factory() as session:
        brand = Brand(name=f"Brand-{uuid4()}")
        session.add(brand)
        await session.flush()
        shared = await create_product(session, brand, "Shared Stock", 5)
        order_a = await create_order(
            session,
            [OrderItem(product_id=shared.id, product_name=shared.name, quantity=3,
                       unit_price=shared.sell_price, subtotal=shared.sell_price * 3)],
        )
        order_b = await create_order(
            session,
            [OrderItem(product_id=shared.id, product_name=shared.name, quantity=3,
                       unit_price=shared.sell_price, subtotal=shared.sell_price * 3)],
        )
        order_a_id = order_a.id
        order_b_id = order_b.id

    async def approve(order_id):
        async with factory() as independent:
            try:
                await transition(independent, order_id, "APPROVED")
                return "approved"
            except HTTPException as exc:
                return exc.detail

    results = await asyncio.gather(approve(order_a_id), approve(order_b_id))
    async with factory() as verify:
        product = (await verify.exec(select(Product).where(Product.id == shared.id))).one()
        status_a = (await verify.exec(select(Order).where(Order.id == order_a_id))).one()
        status_b = (await verify.exec(select(Order).where(Order.id == order_b_id))).one()

    assert results.count("approved") == 1
    assert product.quantity == 2
    assert {status_a.status, status_b.status}.issubset({"PENDING", "APPROVED"})
    assert sum(order.status == "APPROVED" for order in (status_a, status_b)) == 1

    async with factory() as session:
        duplicate_order = await create_order(
            session,
            [OrderItem(product_id=shared.id, product_name=shared.name, quantity=1,
                       unit_price=shared.sell_price, subtotal=shared.sell_price)],
        )
        duplicate_order_id = duplicate_order.id

    async def duplicate_approval():
        async with factory() as independent:
            try:
                await transition(independent, duplicate_order_id, "APPROVED")
                return "approved"
            except HTTPException as exc:
                return exc.detail

    duplicate_results = await asyncio.gather(
        duplicate_approval(), duplicate_approval()
    )
    assert duplicate_results.count("approved") == 1

    async with factory() as verify:
        final_product = (await verify.exec(select(Product).where(Product.id == shared.id))).one()
        final_order = (await verify.exec(select(Order).where(Order.id == duplicate_order_id))).one()
        assert final_product.quantity == 1
        assert final_order.status == "APPROVED"
