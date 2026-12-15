"""Add trigram indexes for admin order search.

Revision ID: a1b3c5d7e9f0
Revises: 9a2d7e1f4c6b
"""
from collections.abc import Sequence

from alembic import op

revision: str = "a1b3c5d7e9f0"
down_revision: str | Sequence[str] | None = "9a2d7e1f4c6b"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS pg_trgm")
    op.execute("CREATE INDEX ix_orders_customer_name_trgm ON orders USING gin (customer_name gin_trgm_ops)")
    op.execute("CREATE INDEX ix_orders_customer_phone_trgm ON orders USING gin (customer_phone gin_trgm_ops)")


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS ix_orders_customer_phone_trgm")
    op.execute("DROP INDEX IF EXISTS ix_orders_customer_name_trgm")
