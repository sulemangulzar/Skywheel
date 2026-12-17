from decimal import Decimal
from uuid import uuid4

import pytest
from fastapi import HTTPException

from backend.models.order_items import OrderItem
from backend.models.order_status_history import OrderStatusHistory
from backend.models.orders import Order
from backend.models.products import Product
from backend.schemas.order import CheckoutRequest
from backend.services.order import checkout, transition


class FakeTransaction:
    def __init__(self) -> None:
        pass

    async def __aenter__(self):
        return self

    async def __aexit__(self, exc_type, exc, tb):
        return False


class FakeSession:
    def __init__(self) -> None:
        self.deleted = []

    def in_transaction(self) -> bool:
        return False

    async def commit(self) -> None:
        pass

    def begin(self):
        return FakeTransaction()

    async def delete(self, item) -> None:
        self.deleted.append(item)

    async def refresh(self, item) -> None:
        pass


def make_product(quantity: int = 10) -> Product:
    return Product(
        code=f"SKU-{uuid4()}",
        name="Tyre",
        cost_price=Decimal(100),
        market_price=Decimal(150),
        sell_price=Decimal(120),
        quantity=quantity,
        alert_quantity=5,
        brand_id=uuid4(),
        category_id=uuid4(),
    )


def make_order(status: str = "PENDING", items=None) -> Order:
    order = Order(
        order_number=f"SW-{uuid4().hex}",
        customer_name="Test Customer",
        customer_phone="123456",
        delivery_address="Test Address",
        total_amount=Decimal(240),
        status=status,
        items=items or [],
        status_history=[],
    )
    if items:
        for item in items:
            item.order_id = order.id
    return order


@pytest.mark.asyncio
async def test_checkout_creates_order_from_client_cart_without_deducting_stock(monkeypatch) -> None:
    product = make_product(quantity=10)
    session = FakeSession()
    captured = {}

    class OrderRepo:
        def __init__(self, session):
            self.session = session
            self.order = None

        async def lock_products(self, ids):
            return [product]

        async def add_order(self, order, items):
            captured["items"] = items
            self.order = order
            order.items = items
            order.status_history = [OrderStatusHistory(order_id=order.id, status="PENDING")]

        async def get_by_id(self, order_id):
            return self.order

    monkeypatch.setattr("backend.services.order.OrderRepository", OrderRepo)

    result = await checkout(
        session,
        CheckoutRequest(
            customer_name="Test Customer",
            customer_phone="123456",
            delivery_address="Test Address",
            items=[{"product_id": str(product.id), "qty": 2}],
        ),
    )

    assert result.status == "PENDING"
    assert result.message == "Order submitted and awaiting admin confirmation."
    assert product.quantity == 10
    order_item = captured["items"][0]
    assert order_item.quantity == 2
    assert order_item.unit_price == product.sell_price
    assert order_item.subtotal == product.sell_price * 2


@pytest.mark.asyncio
async def test_approval_deducts_exact_quantity_and_records_history(monkeypatch) -> None:
    product = make_product(quantity=10)
    item = OrderItem(product_id=product.id, product_name="Tyre", quantity=3,
                     unit_price=Decimal(120), subtotal=Decimal(360))
    order = make_order(items=[item])
    session = FakeSession()
    history_statuses = []

    class OrderRepo:
        def __init__(self, session):
            pass

        async def get_by_id(self, order_id, lock=False):
            return order

        async def lock_products(self, ids):
            return [product]

        async def add_history(self, order_id, status):
            history_statuses.append(status)
            order.status_history.append(OrderStatusHistory(order_id=order.id, status=status))

    monkeypatch.setattr("backend.services.order.OrderRepository", OrderRepo)

    result = await transition(session, order.id, "APPROVED")

    assert result.status == "APPROVED"
    assert product.quantity == 7
    assert history_statuses == ["APPROVED"]


@pytest.mark.asyncio
async def test_cancelled_order_can_be_approved_again_and_re_reserves_stock(monkeypatch) -> None:
    product = make_product(quantity=10)
    item = OrderItem(product_id=product.id, product_name="Tyre", quantity=3,
                     unit_price=Decimal(120), subtotal=Decimal(360))
    order = make_order(status="CANCELLED", items=[item])
    session = FakeSession()
    history_statuses = []

    class OrderRepo:
        def __init__(self, session):
            pass

        async def get_by_id(self, order_id, lock=False):
            return order

        async def lock_products(self, ids):
            return [product]

        async def add_history(self, order_id, status):
            history_statuses.append(status)
            order.status_history.append(OrderStatusHistory(order_id=order.id, status=status))

    monkeypatch.setattr("backend.services.order.OrderRepository", OrderRepo)

    result = await transition(session, order.id, "APPROVED")

    assert result.status == "APPROVED"
    assert product.quantity == 7
    assert history_statuses == ["APPROVED"]


@pytest.mark.asyncio
async def test_rejection_does_not_deduct_stock(monkeypatch) -> None:
    product = make_product(quantity=10)
    item = OrderItem(product_id=product.id, product_name="Tyre", quantity=3,
                     unit_price=Decimal(120), subtotal=Decimal(360))
    order = make_order(items=[item])
    session = FakeSession()

    class OrderRepo:
        def __init__(self, session):
            pass

        async def get_by_id(self, order_id, lock=False):
            return order

        async def add_history(self, order_id, status):
            order.status_history.append(OrderStatusHistory(order_id=order.id, status=status))

    monkeypatch.setattr("backend.services.order.OrderRepository", OrderRepo)

    result = await transition(session, order.id, "REJECTED")

    assert result.status == "REJECTED"
    assert product.quantity == 10
    assert [history.status for history in order.status_history] == ["REJECTED"]


@pytest.mark.asyncio
@pytest.mark.parametrize("quantity", [0, 2])
async def test_insufficient_stock_prevents_approval(monkeypatch, quantity) -> None:
    product = make_product(quantity=quantity)
    item = OrderItem(product_id=product.id, product_name="Tyre", quantity=3,
                     unit_price=Decimal(120), subtotal=Decimal(360))
    order = make_order(items=[item])
    session = FakeSession()

    class OrderRepo:
        def __init__(self, session):
            pass

        async def get_by_id(self, order_id, lock=False):
            return order

        async def lock_products(self, ids):
            return [product]

    monkeypatch.setattr("backend.services.order.OrderRepository", OrderRepo)

    with pytest.raises(HTTPException) as exc:
        await transition(session, order.id, "APPROVED")

    assert exc.value.status_code == 409
    assert order.status == "PENDING"
    assert product.quantity == quantity


@pytest.mark.asyncio
@pytest.mark.parametrize("status", ["APPROVED", "REJECTED"])
async def test_duplicate_or_processed_transition_is_rejected(monkeypatch, status) -> None:
    order = make_order(status=status)
    session = FakeSession()

    class OrderRepo:
        def __init__(self, session):
            pass

        async def get_by_id(self, order_id, lock=False):
            return order

    monkeypatch.setattr("backend.services.order.OrderRepository", OrderRepo)

    with pytest.raises(HTTPException) as exc:
        await transition(session, order.id, "APPROVED" if status == "APPROVED" else "REJECTED")

    assert exc.value.status_code == 409
