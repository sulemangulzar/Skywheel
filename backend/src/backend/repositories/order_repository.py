from __future__ import annotations

from uuid import UUID

from sqlalchemy import func
from sqlalchemy.orm import selectinload
from sqlmodel import or_, select
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.order_items import OrderItem
from backend.models.order_status_history import OrderStatusHistory
from backend.models.orders import Order
from backend.models.products import Product


class OrderRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_by_idempotency_key(self, key: str) -> Order | None:
        result = await self.session.exec(
            select(Order)
            .options(selectinload(Order.items), selectinload(Order.status_history))
            .where(Order.idempotency_key == key)
        )
        return result.one_or_none()

    async def get_by_id(self, order_id: UUID, lock: bool = False) -> Order | None:
        statement = (
            select(Order)
            .options(selectinload(Order.items), selectinload(Order.status_history))
            .where(Order.id == order_id)
        )
        if lock:
            statement = statement.with_for_update()
        result = await self.session.exec(statement)
        return result.one_or_none()

    async def list(
        self,
        status: str | None,
        search: str | None,
        offset: int,
        limit: int,
    ) -> tuple[list[Order], int]:
        filters = []
        if status:
            filters.append(Order.status == status)
        if search:
            pattern = f"%{search}%"
            filters.append(
                or_(
                    Order.order_number.ilike(pattern),
                    Order.customer_name.ilike(pattern),
                    Order.customer_phone.ilike(pattern),
                )
            )
        statement = (
            select(Order, func.count().over().label("total_count"))
            .options(selectinload(Order.items), selectinload(Order.status_history))
            .where(*filters)
            .order_by(Order.created_at.desc(), Order.id.desc())
            .offset(offset)
            .limit(limit)
        )
        result = await self.session.exec(statement)
        rows = result.all()
        items = [row[0] for row in rows]
        total = int(rows[0][1]) if rows else 0
        return items, total

    async def lock_products(self, product_ids: list[UUID]) -> list[Product]:
        unique_ids = sorted(set(product_ids), key=str)
        result = await self.session.exec(
            select(Product)
            .where(Product.id.in_(unique_ids))
            .order_by(Product.id)
            .with_for_update()
        )
        return list(result.all())

    async def add_order(self, order: Order, items: list[OrderItem]) -> None:
        self.session.add(order)
        self.session.add_all(items)
        self.session.add(OrderStatusHistory(order_id=order.id, status="PENDING"))

    async def add_history(
        self, order_id: UUID, status: str, reason: str | None = None
    ) -> None:
        self.session.add(
            OrderStatusHistory(order_id=order_id, status=status, reason=reason)
        )

    async def delete(self, order: Order) -> None:
        for item in order.items:
            await self.session.delete(item)
        for history in order.status_history:
            await self.session.delete(history)
        await self.session.delete(order)
        await self.session.commit()
