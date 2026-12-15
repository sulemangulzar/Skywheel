"""Move the product/supplier link onto products as a single supplier_id.

Revision ID: i9d1e3g5b7c9
Revises: g7b9d1f3h5j7
Create Date: 2026-11-24
"""
from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "i9d1e3g5b7c9"
down_revision: str | Sequence[str] | None = "g7b9d1f3h5j7"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

FK_NAME = "fk_products_supplier_id_suppliers"


def upgrade() -> None:
    op.add_column(
        "products",
        sa.Column("supplier_id", postgresql.UUID(as_uuid=True), nullable=True),
    )

    # Keep one existing link per product; the join table allowed several.
    op.execute(
        "UPDATE products SET supplier_id = links.supplier_id "
        "FROM (SELECT DISTINCT ON (product_id) product_id, supplier_id "
        "FROM product_suppliers ORDER BY product_id, supplier_id) AS links "
        "WHERE products.id = links.product_id"
    )

    op.create_foreign_key(
        FK_NAME,
        "products",
        "suppliers",
        ["supplier_id"],
        ["id"],
        ondelete="RESTRICT",
    )
    op.create_index("ix_products_supplier_id", "products", ["supplier_id"])

    op.drop_index("ix_product_suppliers_supplier_id", table_name="product_suppliers")
    op.drop_table("product_suppliers")


def downgrade() -> None:
    op.create_table(
        "product_suppliers",
        sa.Column("product_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("supplier_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.ForeignKeyConstraint(["product_id"], ["products.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(
            ["supplier_id"], ["suppliers.id"], ondelete="RESTRICT"
        ),
        sa.PrimaryKeyConstraint("product_id", "supplier_id"),
    )
    op.create_index(
        "ix_product_suppliers_supplier_id",
        "product_suppliers",
        ["supplier_id"],
    )
    op.execute(
        "INSERT INTO product_suppliers (product_id, supplier_id) "
        "SELECT id, supplier_id FROM products WHERE supplier_id IS NOT NULL"
    )

    op.drop_index("ix_products_supplier_id", table_name="products")
    op.drop_constraint(FK_NAME, "products", type_="foreignkey")
    op.drop_column("products", "supplier_id")
