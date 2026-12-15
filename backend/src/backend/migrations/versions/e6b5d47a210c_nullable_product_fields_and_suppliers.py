"""Allow blank product fields and link products with multiple suppliers.

Revision ID: e6b5d47a210c
Revises: d4ab8c19f2e3
Create Date: 2026-11-21
"""
from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "e6b5d47a210c"
down_revision: str | Sequence[str] | None = "d4ab8c19f2e3"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.alter_column(
        "products",
        "brand_id",
        existing_type=postgresql.UUID(as_uuid=True),
        existing_nullable=False,
        nullable=True,
    )
    op.alter_column(
        "products",
        "market_price",
        existing_type=sa.Numeric(precision=12, scale=2),
        existing_nullable=False,
        nullable=True,
    )
    op.create_table(
        "product_suppliers",
        sa.Column("product_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("supplier_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.ForeignKeyConstraint(
            ["product_id"], ["products.id"], ondelete="CASCADE"
        ),
        sa.ForeignKeyConstraint(
            ["supplier_id"], ["suppliers.id"], ondelete="RESTRICT"
        ),
        sa.PrimaryKeyConstraint("product_id", "supplier_id"),
    )
    op.create_index(
        "ix_product_suppliers_supplier_id",
        "product_suppliers",
        ["supplier_id"],
        unique=False,
    )


def downgrade() -> None:
    connection = op.get_bind()
    null_count = connection.execute(
        sa.text(
            "SELECT COUNT(*) FROM products "
            "WHERE brand_id IS NULL OR market_price IS NULL"
        )
    ).scalar_one()
    if null_count:
        raise RuntimeError(
            "Cannot downgrade while products contain blank brand_id or market_price values."
        )

    op.drop_index(
        "ix_product_suppliers_supplier_id", table_name="product_suppliers"
    )
    op.drop_table("product_suppliers")
    op.alter_column(
        "products",
        "market_price",
        existing_type=sa.Numeric(precision=12, scale=2),
        existing_nullable=True,
        nullable=False,
    )
    op.alter_column(
        "products",
        "brand_id",
        existing_type=postgresql.UUID(as_uuid=True),
        existing_nullable=True,
        nullable=False,
    )
