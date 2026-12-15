from datetime import UTC, datetime
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import Column, DateTime, String, Text
from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from backend.models.products import Product


def utc_now() -> datetime:
    return datetime.now(UTC)


class Supplier(SQLModel, table=True):
    __tablename__ = "suppliers"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    name: str = Field(
        min_length=1,
        max_length=150,
        sa_column=Column(String(150), nullable=False),
    )
    phone: str | None = Field(
        default=None,
        max_length=30,
        sa_column=Column(String(30), nullable=True),
    )
    address: str | None = Field(default=None, sa_column=Column(Text, nullable=True))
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

    products: list["Product"] = Relationship(back_populates="supplier")