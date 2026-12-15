from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import Column, DateTime, Enum as SAEnum, ForeignKey, String
from sqlmodel import Field, Relationship, SQLModel

from backend.models.brands import utc_now
from backend.models.orders import OrderStatus


class OrderStatusHistory(SQLModel, table=True):
    __tablename__ = "order_status_history"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    order_id: UUID = Field(
        sa_column=Column(
            ForeignKey("orders.id", ondelete="CASCADE"),
            nullable=False,
            index=True,
        )
    )
    status: OrderStatus = Field(
        sa_column=Column(SAEnum(OrderStatus, name="order_status", create_type=False), nullable=False)
    )
    reason: str | None = Field(default=None, max_length=500, sa_column=Column(String(500), nullable=True))
    created_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(DateTime(timezone=True), nullable=False, default=utc_now),
    )

    order: "Order" = Relationship(back_populates="status_history")