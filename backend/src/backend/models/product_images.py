from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import Column, DateTime, ForeignKey, String
from sqlmodel import Field, Relationship, SQLModel

from backend.models.brands import utc_now


class ProductImage(SQLModel, table=True):
    __tablename__ = "product_images"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    product_id: UUID = Field(
        sa_column=Column(
            ForeignKey("products.id", ondelete="CASCADE"),
            nullable=False,
            index=True,
        )
    )
    image_url: str = Field(
        min_length=1,
        max_length=2048,
        sa_column=Column(String(2048), nullable=False),
    )
    display_order: int = Field(default=0, nullable=False)
    created_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(DateTime(timezone=True), nullable=False, default=utc_now),
    )

    product: "Product" = Relationship(back_populates="images")