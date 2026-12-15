from datetime import datetime
from decimal import Decimal
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, Column, DateTime, ForeignKey, Numeric, String
from sqlmodel import Field, Relationship, SQLModel

from backend.models.brands import utc_now


class OrderItem(SQLModel, table=True):
    __tablename__ = "order_items"
    __table_args__ = (
        CheckConstraint("quantity > 0", name="ck_order_items_quantity_positive"),
        CheckConstraint("unit_price >= 0", name="ck_order_items_unit_price_non_negative"),
        CheckConstraint("subtotal >= 0", name="ck_order_items_subtotal_non_negative"),
    )

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    order_id: UUID = Field(
        sa_column=Column(
            ForeignKey("orders.id", ondelete="CASCADE"),
            nullable=False,
            index=True,
        )
    )
    product_id: UUID = Field(
        sa_column=Column(
            ForeignKey("products.id", ondelete="RESTRICT"),
            nullable=False,
            index=True,
        )
    )
    product_name: str = Field(
        min_length=1, max_length=200, sa_column=Column(String(200), nullable=False)
    )
    quantity: int = Field(nullable=False)
    unit_price: Decimal = Field(sa_column=Column(Numeric(12, 2), nullable=False))
    subtotal: Decimal = Field(sa_column=Column(Numeric(12, 2), nullable=False))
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

    order: "Order" = Relationship(back_populates="items")
    product: "Product" = Relationship(back_populates="order_items")