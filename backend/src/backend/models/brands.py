from datetime import UTC, datetime
from uuid import UUID, uuid4

from sqlalchemy import Column, DateTime, String
from sqlmodel import Field, Relationship, SQLModel


def utc_now() -> datetime:
    return datetime.now(UTC)


class Brand(SQLModel, table=True):
    __tablename__ = "brands"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    name: str = Field(
        min_length=1,
        max_length=150,
        sa_column=Column(String(150), nullable=False, unique=True, index=True),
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

    products: list["Product"] = Relationship(back_populates="brand")