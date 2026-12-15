from datetime import datetime
from decimal import Decimal
from enum import Enum
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, Column, DateTime, Enum as SAEnum, Numeric, String, Text
from sqlmodel import Field, Relationship, SQLModel

from backend.models.brands import utc_now

if TYPE_CHECKING:
    from backend.models.order_items import OrderItem
    from backend.models.order_status_history import OrderStatusHistory


class OrderStatus(str, Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"

    CANCELLED = "CANCELLED"
    SHIPPED = "SHIPPED"
    DELIVERED = "DELIVERED"

    RETURNED = "RETURNED"


class Order(SQLModel, table=True):
    __tablename__ = "orders"
    __table_args__ = (
        CheckConstraint("total_amount >= 0", name="ck_orders_total_amount_non_negative"),
    )

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    order_number: str = Field(
        min_length=1,
        max_length=50,
        sa_column=Column(String(50), nullable=False, unique=True, index=True),
    )
    idempotency_key: str | None = Field(
        default=None,
        max_length=100,
        sa_column=Column(String(100), nullable=True, unique=True, index=True),
    )
    customer_name: str = Field(
        min_length=1, max_length=150, sa_column=Column(String(150), nullable=False)
    )
    customer_phone: str = Field(
        min_length=1, max_length=30, sa_column=Column(String(30), nullable=False)
    )
    customer_email: str | None = Field(
        default=None, max_length=320, sa_column=Column(String(320), nullable=True)
    )
    delivery_address: str = Field(sa_column=Column(Text, nullable=False))
    total_amount: Decimal = Field(
        sa_column=Column(Numeric(12, 2), nullable=False)
    )
    status: OrderStatus = Field(
        default=OrderStatus.PENDING,
        max_length=20,
        sa_column=Column(SAEnum(OrderStatus, name="order_status"), nullable=False, default=OrderStatus.PENDING, index=True),
    )
    created_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(DateTime(timezone=True), nullable=False, default=utc_now),
    )
    updated_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(
            DateTime(timezone=True), nullable=False, default=utc_now, onupdate=utc_now
        ),
    )

    items: list["OrderItem"] = Relationship(back_populates="order")
    status_history: list["OrderStatusHistory"] = Relationship(
        back_populates="order"
    )