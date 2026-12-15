"""Constrain order statuses and add checkout idempotency.

Revision ID: d4e6f8a0b2c3
Revises: c3d5e7f9a1b2
"""
from collections.abc import Sequence

from alembic import op
import sqlalchemy as sa

revision: str = "d4e6f8a0b2c3"
down_revision: str | Sequence[str] | None = "c3d5e7f9a1b2"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    order_status = sa.Enum("PENDING", "APPROVED", name="order_status")
    order_status.create(op.get_bind(), checkfirst=True)
    op.execute("ALTER TABLE orders ALTER COLUMN status TYPE order_status USING status::order_status")
    op.execute("ALTER TABLE order_status_history ALTER COLUMN status TYPE order_status USING status::order_status")
    op.add_column("orders", sa.Column("idempotency_key", sa.String(length=100), nullable=True))
    op.create_index("ix_orders_idempotency_key", "orders", ["idempotency_key"], unique=True)


def downgrade() -> None:
    op.drop_index("ix_orders_idempotency_key", table_name="orders")
    op.drop_column("orders", "idempotency_key")
    op.execute("ALTER TABLE order_status_history ALTER COLUMN status TYPE varchar(50) USING status::text")
    op.execute("ALTER TABLE orders ALTER COLUMN status TYPE varchar(20) USING status::text")
    sa.Enum(name="order_status").drop(op.get_bind(), checkfirst=True)
