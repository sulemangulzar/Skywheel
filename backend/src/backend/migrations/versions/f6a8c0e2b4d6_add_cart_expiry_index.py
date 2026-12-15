"""Index cart expiry for cleanup queries.

Revision ID: f6a8c0e2b4d6
Revises: e5f7a9b1c3d4
"""
from collections.abc import Sequence

from alembic import op

revision: str = "f6a8c0e2b4d6"
down_revision: str | Sequence[str] | None = "e5f7a9b1c3d4"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_index("ix_carts_expires_at", "carts", ["expires_at"])


def downgrade() -> None:
    op.drop_index("ix_carts_expires_at", table_name="carts")
