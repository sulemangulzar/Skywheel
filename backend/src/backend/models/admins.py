from datetime import UTC, datetime
from enum import Enum
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, Column, DateTime, Enum as SAEnum, String
from sqlmodel import Field, Relationship, SQLModel

def utc_now() -> datetime:
    return datetime.now(UTC)


class AdminRole(str, Enum):
    SUPER_ADMIN = "SUPER_ADMIN"
    ADMIN = "ADMIN"


class Admin(SQLModel, table=True):
    __tablename__ = "admins"
    __table_args__ = (
        CheckConstraint(
            "role <> 'SUPER_ADMIN' OR is_active = TRUE",
            name="ck_admin_super_admin_active",
        ),
    )

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    full_name: str = Field(
        min_length=1,
        max_length=150,
        sa_column=Column(String(150), nullable=False),
    )
    email: str = Field(
        min_length=1,
        max_length=320,
        sa_column=Column(String(320), nullable=False, unique=True, index=True),
    )
    password_hash: str = Field(
        min_length=1,
        max_length=255,
        sa_column=Column(String(255), nullable=False),
    )
    role: AdminRole = Field(
        default=AdminRole.ADMIN,
        sa_column=Column(
            SAEnum(AdminRole, name="admin_role"), nullable=False, default=AdminRole.ADMIN
        ),
    )
    is_active: bool = Field(default=True, nullable=False)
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

    sessions: list["AdminSession"] = Relationship(back_populates="admin")
