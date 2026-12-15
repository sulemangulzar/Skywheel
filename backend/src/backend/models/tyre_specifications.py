from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, Column, DateTime, ForeignKey, String
from sqlmodel import Field, Relationship, SQLModel

from backend.models.brands import utc_now


class TyreSpecification(SQLModel, table=True):
    __tablename__ = "tyre_specifications"
    __table_args__ = (
        CheckConstraint("width >= 0", name="ck_tyre_specifications_width_non_negative"),
        CheckConstraint(
            "profile >= 0", name="ck_tyre_specifications_profile_non_negative"
        ),
        CheckConstraint(
            "rim_size >= 0", name="ck_tyre_specifications_rim_size_non_negative"
        ),
    )

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    product_id: UUID = Field(
        sa_column=Column(
            ForeignKey("products.id", ondelete="CASCADE"),
            nullable=False,
            unique=True,
            index=True,
        )
    )
    width: int | None = Field(default=None, nullable=True)
    profile: int | None = Field(default=None, nullable=True)
    rim_size: int | None = Field(default=None, nullable=True)
    load_index: str | None = Field(
        default=None,
        max_length=10,
        sa_column=Column(String(10), nullable=True),
    )
    speed_rating: str | None = Field(
        default=None,
        max_length=10,
        sa_column=Column(String(10), nullable=True),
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

    product: "Product" = Relationship(back_populates="tyre_specification")