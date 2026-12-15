"""Add guest cart expiration.

Revision ID: c3d5e7f9a1b2
Revises: b2c4d6e8f0a1
"""
from collections.abc import Sequence

from alembic import op
import sqlalchemy as sa

revision: str = "c3d5e7f9a1b2"
down_revision: str | Sequence[str] | None = "b2c4d6e8f0a1"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("carts", sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True))
    op.execute("UPDATE carts SET expires_at = updated_at + interval '30 days'")
    op.alter_column("carts", "expires_at", nullable=False)


def downgrade() -> None:
    op.drop_column("carts", "expires_at")
