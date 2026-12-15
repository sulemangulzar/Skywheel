import asyncio
from datetime import UTC, datetime
from decimal import Decimal
from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import async_sessionmaker
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.admin_sessions import AdminSession
from backend.models.admins import Admin, AdminRole
from backend.models.brands import Brand
from backend.models.categories import Category
from backend.models.order_items import OrderItem
from backend.models.order_status_history import OrderStatusHistory
from backend.models.orders import Order, OrderStatus
from backend.models.product_images import ProductImage
from backend.models.products import Product
from backend.models.tyre_specifications import TyreSpecification
from backend.schemas.inventory import InventoryAdjustmentRequest
from backend.schemas.order import CheckoutRequest
from backend.services.inventory import adjust_inventory
from backend.services.order import checkout, transition

pytestmark = pytest.mark.integration


async def _tyre_category(session: AsyncSession) -> Category:
    return (await session.exec(select(Category).where(Category.name == "Tyres"))).one()


async def _product(session: AsyncSession, brand: Brand, quantity: int) -> Product:
    product = Product(
        code=f"REL-{uuid4()}",
        name=f"Reliability product {uuid4()}",
        cost_price=Decimal("100"),
        market_price=Decimal("150"),
        sell_price=Decimal("120"),
        quantity=quantity,
        alert_quantity=2,
        brand_id=brand.id,
        category_id=(await _tyre_category(session)).id,
        is_active=True,
    )
    session.add(product)
    await session.flush()
    return product


async def _order(session: AsyncSession, product: Product, quantity: int) -> Order:
    order = Order(
        order_number=f"REL-{uuid4().hex}",
        customer_name="Reliability Test",
        customer_phone="123456789",
        delivery_address="Test Address",
        total_amount=product.sell_price * quantity,
        status=OrderStatus.PENDING,
    )
    session.add(order)
    await session.flush()
    session.add(
        OrderItem(
            order_id=order.id,
            product_id=product.id,
            product_name=product.name,
            quantity=quantity,
            unit_price=product.sell_price,
            subtotal=product.sell_price * quantity,
        )
    )
    session.add(OrderStatusHistory(order_id=order.id, status="PENDING"))
    await session.commit()
    return order


@pytest.fixture
async def reliability_cleanup(integration_engine):
    factory = async_sessionmaker(integration_engine, expire_on_commit=False, class_=AsyncSession)
    async with factory() as session:
        await session.execute(
            text(
                "TRUNCATE TABLE order_status_history, order_items, orders, "
                "product_images, tyre_specifications, products, brands "
                "CASCADE"
            )
        )
        await session.commit()
    yield
    async with factory() as session:
        await session.execute(
            text(
                "TRUNCATE TABLE order_status_history, order_items, orders, "
                "product_images, tyre_specifications, products, brands "
                "CASCADE"
            )
        )
        await session.commit()


@pytest.mark.asyncio
async def test_concurrent_inventory_adjustments_are_serialized(
    integration_engine, reliability_cleanup
):
    factory = async_sessionmaker(integration_engine, expire_on_commit=False, class_=AsyncSession)
    async with factory() as setup:
        brand = Brand(name=f"Brand-{uuid4()}")
        setup.add(brand)
        await setup.flush()
        product = await _product(setup, brand, 10)
        product_id = product.id
        await setup.commit()

    start = asyncio.Event()

    async def adjust(delta: int):
        async with factory() as session:
            await start.wait()
            request = InventoryAdjustmentRequest(
                adjustment_type="ADD" if delta > 0 else "REMOVE",
                quantity=abs(delta),
                reason="concurrency test",
            )
            return await adjust_inventory(session, product_id, request)

    tasks = [asyncio.create_task(adjust(3)), asyncio.create_task(adjust(-2))]
    start.set()
    results = await asyncio.gather(*tasks)

    async with factory() as verify:
        final = (await verify.exec(select(Product).where(Product.id == product_id))).one()

    assert {result.quantity for result in results} <= {8, 13}
    assert final.quantity == 11
    assert final.quantity >= 0


@pytest.mark.asyncio
async def test_select_for_update_blocks_until_commit(integration_engine, reliability_cleanup):
    factory = async_sessionmaker(integration_engine, expire_on_commit=False, class_=AsyncSession)
    async with factory() as setup:
        brand = Brand(name=f"Brand-{uuid4()}")
        setup.add(brand)
        await setup.flush()
        product = await _product(setup, brand, 4)
        product_id = product.id
        await setup.commit()

    first = factory()
    second = factory()
    first_locked = asyncio.Event()
    second_acquired = asyncio.Event()

    try:
        await first.begin()
        await first.exec(
            select(Product).where(Product.id == product_id).with_for_update()
        )
        first_locked.set()

        async def acquire_second_lock():
            await first_locked.wait()
            await second.begin()
            await second.exec(
                select(Product).where(Product.id == product_id).with_for_update()
            )
            second_acquired.set()

        task = asyncio.create_task(acquire_second_lock())
        await asyncio.wait_for(first_locked.wait(), timeout=1)
        with pytest.raises(asyncio.TimeoutError):
            await asyncio.wait_for(second_acquired.wait(), timeout=0.1)

        await first.commit()
        await asyncio.wait_for(second_acquired.wait(), timeout=2)
        await second.rollback()
        await task
    finally:
        await first.close()
        await second.close()


@pytest.mark.asyncio
async def test_concurrent_approval_same_order_has_one_success(
    integration_engine, reliability_cleanup
):
    factory = async_sessionmaker(integration_engine, expire_on_commit=False, class_=AsyncSession)
    async with factory() as setup:
        brand = Brand(name=f"Brand-{uuid4()}")
        setup.add(brand)
        await setup.flush()
        product = await _product(setup, brand, 5)
        order = await _order(setup, product, 3)
        product_id, order_id = product.id, order.id

    async def approve():
        async with factory() as session:
            try:
                await transition(session, order_id, "APPROVED")
                return "approved"
            except HTTPException as exc:
                return exc.status_code

    results = await asyncio.gather(approve(), approve())
    async with factory() as verify:
        final_product = (await verify.exec(select(Product).where(Product.id == product_id))).one()
        final_order = (await verify.exec(select(Order).where(Order.id == order_id))).one()
        history = (await verify.exec(select(OrderStatusHistory).where(OrderStatusHistory.order_id == order_id))).all()

    assert results.count("approved") == 1
    assert final_product.quantity == 2
    assert final_order.status == "APPROVED"
    assert [entry.status for entry in history].count("APPROVED") == 1


@pytest.mark.asyncio
async def test_checkout_idempotency_retry_returns_same_order(
    integration_engine, reliability_cleanup
):
    factory = async_sessionmaker(integration_engine, expire_on_commit=False, class_=AsyncSession)
    async with factory() as session:
        brand = Brand(name=f"Brand-{uuid4()}")
        session.add(brand)
        await session.flush()
        product = await _product(session, brand, 8)
        key = f"idem-{uuid4()}"
        request = CheckoutRequest(
            customer_name="Idempotent Customer",
            customer_phone="123456789",
            delivery_address="Idempotent Address",
            items=[{"product_id": str(product.id), "qty": 2}],
        )
        first = await checkout(session, request, key)
        retry = await checkout(session, request, key)
        changed_request = request.model_copy(update={"customer_name": "Different Customer"})
        changed_retry = await checkout(session, changed_request, key)

        count = (await session.exec(select(Order).where(Order.idempotency_key == key))).all()
        assert first.id == retry.id == changed_retry.id
        assert len(count) == 1
        assert count[0].status == "PENDING"


@pytest.mark.asyncio
async def test_foreign_key_cascade_and_set_null_behavior(
    integration_engine, reliability_cleanup
):
    factory = async_sessionmaker(integration_engine, expire_on_commit=False, class_=AsyncSession)
    async with factory() as session:
        brand = Brand(name=f"Brand-{uuid4()}")
        session.add(brand)
        await session.flush()
        product = await _product(session, brand, 4)
        image = ProductImage(product_id=product.id, image_url="https://example/image.jpg", display_order=0)
        tyre = TyreSpecification(product_id=product.id, width=205)
        session.add_all([image, tyre])
        await session.commit()
        product_id = product.id
        await session.delete(product)
        await session.commit()

        assert not (await session.exec(select(ProductImage).where(ProductImage.product_id == product_id))).all()
        assert not (await session.exec(select(TyreSpecification).where(TyreSpecification.product_id == product_id))).all()

        admin = Admin(
            full_name="FK Admin",
            email=f"fk-{uuid4()}@example.com",
            password_hash="test-hash",
            role=AdminRole.SUPER_ADMIN,
            is_active=True,
        )
        session.add(admin)
        await session.flush()
        admin_id = admin.id
        session.add(
            AdminSession(
                admin_id=admin_id,
                refresh_token=f"token-{uuid4()}",
                expires_at=datetime.now(UTC),
            )
        )
        await session.commit()
        await session.delete(admin)
        await session.commit()

        assert not (await session.exec(select(AdminSession).where(AdminSession.admin_id == admin_id))).all()


@pytest.mark.asyncio
async def test_foreign_key_restrict_prevents_brand_delete_with_product(
    integration_engine, reliability_cleanup
):
    factory = async_sessionmaker(integration_engine, expire_on_commit=False, class_=AsyncSession)
    async with factory() as session:
        brand = Brand(name=f"Brand-{uuid4()}")
        session.add(brand)
        await session.flush()
        product = await _product(session, brand, 4)
        await session.commit()
        await session.delete(brand)
        with pytest.raises(IntegrityError):
            await session.commit()
        await session.rollback()
        assert (await session.exec(select(Product).where(Product.id == product.id))).one()


@pytest.mark.asyncio
async def test_concurrent_checkout_same_idempotency_key_creates_one_order(
    integration_engine, reliability_cleanup
):
    factory = async_sessionmaker(integration_engine, expire_on_commit=False, class_=AsyncSession)
    async with factory() as setup:
        brand = Brand(name=f"Brand-{uuid4()}")
        setup.add(brand)
        await setup.flush()
        product = await _product(setup, brand, 8)
        product_id = product.id
        await setup.commit()

    key = f"idem-concurrent-{uuid4()}"
    request = CheckoutRequest(
        customer_name="Concurrent Customer",
        customer_phone="123456789",
        delivery_address="Concurrent Address",
        items=[{"product_id": str(product.id), "qty": 2}],
    )

    async def submit():
        async with factory() as session:
            return await checkout(session, request, key)

    results = await asyncio.gather(submit(), submit())

    async with factory() as verify:
        orders = (await verify.exec(select(Order).where(Order.idempotency_key == key))).all()
        product = (await verify.exec(select(Product).where(Product.id == product_id))).one()

    assert len({result.id for result in results}) == 1
    assert len(orders) == 1
    assert orders[0].status == "PENDING"
    assert product.quantity == 8


@pytest.mark.asyncio
async def test_order_lifecycle_states_and_stock_restoration(
    integration_engine, reliability_cleanup
):
    factory = async_sessionmaker(integration_engine, expire_on_commit=False, class_=AsyncSession)
    async with factory() as session:
        brand = Brand(name=f"Brand-{uuid4()}")
        session.add(brand)
        await session.flush()
        product = await _product(session, brand, 5)
        order = await _order(session, product, 3)
        order_id = order.id

        for target in ("APPROVED", "SHIPPED", "DELIVERED", "RETURN_REQUESTED", "RETURNED"):
            await transition(session, order_id, target, reason=f"reliability {target}")

        await session.refresh(product)
        persisted = (await session.exec(select(Order).where(Order.id == order_id))).one()
        history = (await session.exec(select(OrderStatusHistory).where(OrderStatusHistory.order_id == order_id))).all()

        assert persisted.status == "RETURNED"
        assert product.quantity == 5
        assert [entry.status for entry in history] == [
            "PENDING", "APPROVED", "SHIPPED", "DELIVERED", "RETURN_REQUESTED", "RETURNED"
        ]
        with pytest.raises(HTTPException) as invalid:
            await transition(session, order_id, "APPROVED")
        assert invalid.value.status_code == 409

        cancellation_order = await _order(session, product, 2)
        await transition(session, cancellation_order.id, "APPROVED")
        await session.refresh(product)
        assert product.quantity == 3
        await transition(session, cancellation_order.id, "CANCELLED")
        await session.refresh(product)
        assert product.quantity == 5
