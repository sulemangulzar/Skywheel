from __future__ import annotations

from datetime import UTC, datetime
from decimal import Decimal
from math import ceil
from urllib.parse import quote
from uuid import UUID, uuid4

from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.core.config import settings
from backend.models.order_items import OrderItem
from backend.models.orders import Order, OrderStatus
from backend.repositories.order_repository import OrderRepository
from backend.schemas.order import (
    AdminOrderCreateRequest,
    AdminOrderPage,
    AdminOrderResponse,
    AdminOrderUpdateRequest,
    CheckoutRequest,
    OrderItemResponse,
    OrderResponse,
    OrderStatusHistoryResponse,
)


def _order_response(order: Order, admin: bool = False):
    data = {
        "id": order.id,
        "order_number": order.order_number,
        "customer_name": order.customer_name,
        "customer_phone": order.customer_phone,
        "customer_email": order.customer_email,
        "delivery_address": order.delivery_address,
        "status": order.status,
        "items": [OrderItemResponse.model_validate(item) for item in order.items],
        "total_amount": order.total_amount,
        "created_at": order.created_at,
        "whatsapp_url": _whatsapp_url(order) if not admin else None,
        "message": (
            "Order submitted and awaiting admin confirmation."
            if not admin and order.status == "PENDING"
            else None
        ),
    }
    if admin:
        data["updated_at"] = order.updated_at
        data["status_history"] = [
            OrderStatusHistoryResponse.model_validate(history)
            for history in sorted(order.status_history, key=lambda item: item.created_at)
        ]
        return AdminOrderResponse(**data)
    return OrderResponse(**data)


def _whatsapp_url(order: Order) -> str | None:
    if not settings.whatsapp_business_phone:
        return None
    lines = [f"Order number: {order.order_number}", f"Customer name: {order.customer_name}",
             f"Customer phone: {order.customer_phone}", f"Delivery address: {order.delivery_address}", "", "Items:"]
    for item in order.items:
        lines.append(f"{item.product_name} x {item.quantity} @ {item.unit_price} = {item.subtotal}")
    lines.append(f"Order total: {order.total_amount}")
    return f"https://wa.me/{settings.whatsapp_business_phone}?text={quote(chr(10).join(lines))}"


async def checkout(
    session: AsyncSession,
    request: CheckoutRequest,
    idempotency_key: str | None = None,
) -> OrderResponse:
    repository = OrderRepository(session)
    if idempotency_key:
        existing = await repository.get_by_idempotency_key(idempotency_key)
        if existing is not None:
            return _order_response(existing)
    if session.in_transaction():
        await session.commit()
    try:
        async with session.begin():
            quantities: dict[UUID, int] = {}
            for item in request.items:
                quantities[item.product_id] = quantities.get(item.product_id, 0) + item.qty
                if quantities[item.product_id] > 20:
                    raise HTTPException(status_code=422, detail="Product quantity cannot exceed 20")
            requested_items = list(quantities.items())

            product_ids = sorted({product_id for product_id, _ in requested_items}, key=str)
            products = {product.id: product for product in await repository.lock_products(product_ids)}

            items: list[OrderItem] = []
            total = Decimal(0)
            for product_id, quantity in requested_items:
                product = products.get(product_id)
                if product is None or not product.is_active:
                    raise HTTPException(status_code=409, detail="Checkout contains unavailable products")
                if quantity > product.quantity:
                    raise HTTPException(status_code=409, detail="Insufficient stock")
                # A pending order holds stock immediately; cancellation releases it.
                product.quantity -= quantity

                subtotal = product.sell_price * quantity
                total += subtotal
                items.append(OrderItem(
                    product_id=product.id,
                    product_name=product.name,
                    quantity=quantity,
                    unit_price=product.sell_price,
                    subtotal=subtotal,
                ))

            order = Order(
                order_number=f"SW-{uuid4().hex[:12].upper()}",
                customer_name=request.customer_name,
                customer_phone=request.customer_phone,
                customer_email=request.customer_email,
                delivery_address=request.delivery_address,
                total_amount=total,
                status="PENDING",
                idempotency_key=idempotency_key,
            )
            for item in items:
                item.order = order
            await repository.add_order(order, items)
    except IntegrityError:
        # Concurrent requests with the same key may both pass the initial lookup.
        # PostgreSQL serializes the unique constraint; after the losing transaction
        # rolls back, return the committed winner rather than creating a duplicate.
        await session.rollback()
        if not idempotency_key:
            raise
        existing = await repository.get_by_idempotency_key(idempotency_key)
        if existing is None:
            raise
        return _order_response(existing)

    await session.refresh(order)
    loaded = await repository.get_by_id(order.id)
    return _order_response(loaded or order)


async def create_manual_order(
    session: AsyncSession,
    request: AdminOrderCreateRequest,
) -> AdminOrderResponse:
    # Keep manual orders on the same stock validation and creation path as checkout.
    created = await checkout(session, request)
    return await get_order(session, created.id)


async def list_orders(
    session: AsyncSession,
    order_status: str | None,
    search: str | None,
    page: int,
    page_size: int,
) -> AdminOrderPage:
    orders, total = await OrderRepository(session).list(
        order_status, search, (page - 1) * page_size, page_size
    )
    return AdminOrderPage(items=[_order_response(order, True) for order in orders], total=total, page=page, page_size=page_size, total_pages=ceil(total / page_size) if total else 0)


async def get_order(session: AsyncSession, order_id: UUID) -> AdminOrderResponse:
    order = await OrderRepository(session).get_by_id(order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return _order_response(order, True)


async def update_order(
    session: AsyncSession, order_id: UUID, request: AdminOrderUpdateRequest
) -> AdminOrderResponse:
    repository = OrderRepository(session)
    order = await repository.get_by_id(order_id, lock=True)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    data = request.model_dump(exclude_unset=True)
    items_update = data.pop("items", None)
    for field, value in data.items():
        setattr(order, field, value)

    if items_update is not None:
        from decimal import Decimal
        from backend.models.products import Product

        item_map = {item.id: item for item in order.items}
        for upd in items_update:
            order_item = item_map.get(upd["id"])
            if order_item is None:
                continue
            diff = upd["quantity"] - order_item.quantity
            if diff != 0:
                if order.status != "CANCELLED":
                    product = await session.get(
                        Product, order_item.product_id, with_for_update=True
                    )
                    if product is not None:
                        if diff > 0:
                            if product.quantity < diff:
                                raise HTTPException(
                                    status_code=400,
                                    detail=f"Insufficient stock for {order_item.product_name}",
                                )
                            product.quantity -= Decimal(diff)
                        else:
                            product.quantity += Decimal(abs(diff))
                order_item.quantity = upd["quantity"]
                order_item.subtotal = order_item.unit_price * Decimal(upd["quantity"])
        order.total_amount = sum(
            (item.subtotal for item in order.items), Decimal("0")
        )

    order.updated_at = datetime.now(UTC)
    await session.commit()
    loaded = await repository.get_by_id(order.id)
    return _order_response(loaded or order, True)


async def delete_order(
    session: AsyncSession, order_id: UUID, actor_admin_id: UUID | None = None
) -> None:
    repository = OrderRepository(session)
    order = await repository.get_by_id(order_id, lock=True)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.status in {"PENDING", "APPROVED"}:
        quantities: dict[UUID, int] = {}
        for item in order.items:
            quantities[item.product_id] = quantities.get(item.product_id, 0) + item.quantity
        products = {
            product.id: product
            for product in await repository.lock_products(sorted(quantities, key=str))
        }
        for product_id, quantity in quantities.items():
            if product_id in products:
                products[product_id].quantity += quantity
    await repository.delete(order)


async def transition(
    session: AsyncSession,
    order_id: UUID,
    target: str,
    actor_admin_id: UUID | None = None,
    reason: str | None = None,
) -> AdminOrderResponse:
    allowed_transitions = {
        "PENDING": {"APPROVED", "CANCELLED"},
        "APPROVED": {"CANCELLED", "SHIPPED"},
        "SHIPPED": {"DELIVERED"},
        "DELIVERED": {"RETURNED"},
        "CANCELLED": {"APPROVED"},
        "RETURNED": set(),
    }
    if target not in allowed_transitions:
        raise HTTPException(status_code=400, detail="Invalid order status")
    repository = OrderRepository(session)
    if session.in_transaction():
        await session.commit()
    async with session.begin():
        order = await repository.get_by_id(order_id, lock=True)
        if order is None:
            raise HTTPException(status_code=404, detail="Order not found")
        if order.status == target:
            raise HTTPException(status_code=409, detail="Order already has this status")

        current = order.status.value if hasattr(order.status, "value") else str(order.status)
        if target not in allowed_transitions.get(current, set()):
            raise HTTPException(
                status_code=409,
                detail=f"Cannot change order from {current} to {target}",
            )

        releases_stock = (
            current in {"PENDING", "APPROVED"} and target == "CANCELLED"
        ) or (current == "DELIVERED" and target == "RETURNED")
        reserves_stock = current == "CANCELLED" and target == "APPROVED"
        if releases_stock or reserves_stock:
            quantities: dict[UUID, int] = {}
            for item in order.items:
                quantities[item.product_id] = quantities.get(item.product_id, 0) + item.quantity
            products = {
                product.id: product
                for product in await repository.lock_products(sorted(quantities, key=str))
            }
            if reserves_stock:
                for product_id, quantity in quantities.items():
                    product = products.get(product_id)
                    if product is None or not product.is_active or product.quantity < quantity:
                        raise HTTPException(status_code=409, detail="Insufficient stock")
                for product_id, quantity in quantities.items():
                    products[product_id].quantity -= quantity
            else:
                for product_id, quantity in quantities.items():
                    if product_id in products:
                        products[product_id].quantity += quantity

        order.status = OrderStatus(target)
        order.updated_at = datetime.now(UTC)
        if reason is None:
            await repository.add_history(order.id, target)
        else:
            await repository.add_history(order.id, target, reason)

    loaded = await repository.get_by_id(order.id)
    return _order_response(loaded or order, True)
