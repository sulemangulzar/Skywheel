"""Add indexes for product search.

Revision ID: f7c8e6d5b4a3
Revises: e6b5d47a210c
Create Date: 2026-11-21
"""
from collections.abc import Sequence

from alembic import op

revision: str = "f7c8e6d5b4a3"
down_revision: str | Sequence[str] | None = "e6b5d47a210c"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS pg_trgm")
    op.execute(
        "CREATE INDEX ix_products_name_trgm ON products "
        "USING gin (name gin_trgm_ops)"
    )
    op.execute(
        "CREATE INDEX ix_products_code_trgm ON products "
        "USING gin (code gin_trgm_ops)"
    )
    op.execute(
        "CREATE INDEX ix_brands_name_trgm ON brands "
        "USING gin (name gin_trgm_ops)"
    )


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS ix_brands_name_trgm")
    op.execute("DROP INDEX IF EXISTS ix_products_code_trgm")
    op.execute("DROP INDEX IF EXISTS ix_products_name_trgm")
