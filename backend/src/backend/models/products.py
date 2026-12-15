from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import (
    CheckConstraint,
    Column,
    DateTime,
    ForeignKey,
    Numeric,
    String,
    Text,
)
from sqlmodel import Field, Relationship, SQLModel

from backend.models.brands import Brand, utc_now
from backend.models.categories import Category
from backend.models.suppliers import Supplier

if TYPE_CHECKING:
    from backend.models.order_items import OrderItem
    from backend.models.product_images import ProductImage
    from backend.models.tyre_specifications import TyreSpecification


class Product(SQLModel, table=True):
    __tablename__ = "products"
    __table_args__ = (
        CheckConstraint("cost_price >= 0", name="ck_products_cost_price_non_negative"),
        CheckConstraint("market_price >= 0", name="ck_products_market_price_non_negative"),
        CheckConstraint("sell_price >= 0", name="ck_products_sell_price_non_negative"),
        CheckConstraint("quantity >= 0", name="ck_products_quantity_non_negative"),
        CheckConstraint("alert_quantity >= 0", name="ck_products_alert_quantity_non_negative"),
    )

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    code: str = Field(
        min_length=1,
        max_length=100,
        sa_column=Column(String(100), nullable=False, unique=True, index=True),
    )
    name: str = Field(
        min_length=1,
        max_length=200,
        sa_column=Column(String(200), nullable=False),
    )
    description: str | None = Field(default=None, sa_column=Column(Text, nullable=True))
    cost_price: Decimal = Field(sa_column=Column(Numeric(12, 2), nullable=False))
    market_price: Decimal | None = Field(
        default=None, sa_column=Column(Numeric(12, 2), nullable=True)
    )
    sell_price: Decimal = Field(sa_column=Column(Numeric(12, 2), nullable=False))
    quantity: Decimal = Field(
        default=Decimal("0"), sa_column=Column(Numeric(12, 2), nullable=False, default=Decimal("0"))
    )
    alert_quantity: int = Field(default=5, nullable=False)
    brand_id: UUID | None = Field(
        default=None,
        sa_column=Column(
            ForeignKey("brands.id", ondelete="RESTRICT"),
            nullable=True,
            index=True,
        ),
    )
    category_id: UUID = Field(
        sa_column=Column(
            ForeignKey("categories.id", ondelete="RESTRICT"),
            nullable=False,
            index=True,
        )
    )
    supplier_id: UUID | None = Field(
        default=None,
        sa_column=Column(
            ForeignKey("suppliers.id", ondelete="RESTRICT"),
            nullable=True,
            index=True,
        ),
    )
    is_active: bool = Field(default=True, nullable=False, index=True)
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

    brand: Brand | None = Relationship(back_populates="products")
    category_record: Category = Relationship(back_populates="products")
    supplier: Supplier | None = Relationship(back_populates="products")
    images: list["ProductImage"] = Relationship(back_populates="product")
    order_items: list["OrderItem"] = Relationship(back_populates="product")
    tyre_specification: "TyreSpecification" = Relationship(
        back_populates="product",
        sa_relationship_kwargs={"uselist": False},
    )

    @property
    def in_stock(self) -> bool:
        return self.quantity > 0