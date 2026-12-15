"""Add fulfillment, cancellation, and return states.

Revision ID: g7b9d1f3h5j7
Revises: f6a8c0e2b4d6
"""
from collections.abc import Sequence

from alembic import op
import sqlalchemy as sa

revision: str = "g7b9d1f3h5j7"
down_revision: str | Sequence[str] | None = "f6a8c0e2b4d6"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    for value in (
        "CANCELLED",
        "SHIPPED",
        "DELIVERED",
        "RETURNED",
    ):
        op.execute(f"ALTER TYPE order_status ADD VALUE IF NOT EXISTS '{value}'")
    op.add_column("order_status_history", sa.Column("reason", sa.String(length=500), nullable=True))


def downgrade() -> None:
    op.drop_column("order_status_history", "reason")
    # PostgreSQL cannot safely remove enum values in place. Restore from backup
    # or recreate the enum manually if a downgrade is ever required.
