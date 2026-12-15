"""Add indexes for admin order filtering and sorting.

Revision ID: 9a2d7e1f4c6b
Revises: f7c8e6d5b4a3
"""
from collections.abc import Sequence

from alembic import op

revision: str = "9a2d7e1f4c6b"
down_revision: str | Sequence[str] | None = "f7c8e6d5b4a3"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_index("ix_orders_status_created_at", "orders", ["status", "created_at", "id"])
    op.create_index("ix_orders_created_at_id", "orders", ["created_at", "id"])
    op.create_index("ix_order_status_history_order_created", "order_status_history", ["order_id", "created_at"])


def downgrade() -> None:
    op.drop_index("ix_order_status_history_order_created", table_name="order_status_history")
    op.drop_index("ix_orders_created_at_id", table_name="orders")
    op.drop_index("ix_orders_status_created_at", table_name="orders")
