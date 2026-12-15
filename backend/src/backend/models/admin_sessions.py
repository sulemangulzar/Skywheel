from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import Column, DateTime, ForeignKey, String
from sqlmodel import Field, Relationship, SQLModel

from backend.models.admins import utc_now


class AdminSession(SQLModel, table=True):
    __tablename__ = "admin_sessions"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    admin_id: UUID = Field(
        sa_column=Column(
            ForeignKey("admins.id", ondelete="CASCADE"),
            nullable=False,
            index=True,
        )
    )
    refresh_token: str = Field(
        min_length=1,
        max_length=2048,
        sa_column=Column(String(2048), nullable=False),
    )
    expires_at: datetime = Field(
        sa_column=Column(DateTime(timezone=True), nullable=False, index=True)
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

    admin: "Admin" = Relationship(back_populates="sessions")