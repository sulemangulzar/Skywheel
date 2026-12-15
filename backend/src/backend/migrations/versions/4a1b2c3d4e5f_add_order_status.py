"""Add order status for checkout workflow."""
from alembic import op
import sqlalchemy as sa

revision = "4a1b2c3d4e5f"
down_revision = "3c4e8f1a2b7d"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("orders", sa.Column("status", sa.String(length=20), nullable=True))
    op.execute("UPDATE orders SET status = 'PENDING' WHERE status IS NULL")
    op.alter_column("orders", "status", nullable=False, server_default="PENDING")
    op.alter_column("orders", "status", server_default=None)
    op.create_index("ix_orders_status", "orders", ["status"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_orders_status", table_name="orders")
    op.drop_column("orders", "status")