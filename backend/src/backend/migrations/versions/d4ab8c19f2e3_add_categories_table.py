"""Normalize product categories into a lookup table.

Revision ID: d4ab8c19f2e3
Revises: 4a1b2c3d4e5f
Create Date: 2026-11-21
"""
from collections.abc import Sequence
from datetime import UTC, datetime
from uuid import UUID

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "d4ab8c19f2e3"
down_revision: str | Sequence[str] | None = "4a1b2c3d4e5f"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


CATEGORY_IDS = {
    "OIL": "00000000-0000-4000-8000-000000000001",
    "ACCESSORY": "00000000-0000-4000-8000-000000000002",
    "TYRE": "00000000-0000-4000-8000-000000000003",
}


def upgrade() -> None:
    now = datetime.now(UTC)
    op.create_table(
        "categories",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("name", sa.String(length=100), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    categories = sa.table(
        "categories",
        sa.column("id", postgresql.UUID(as_uuid=True)),
        sa.column("name", sa.String(length=100)),
        sa.column("created_at", sa.DateTime(timezone=True)),
        sa.column("updated_at", sa.DateTime(timezone=True)),
    )
    op.bulk_insert(
        categories,
        [
            {"id": UUID(CATEGORY_IDS["OIL"]), "name": "Oil", "created_at": now, "updated_at": now},
            {
                "id": UUID(CATEGORY_IDS["ACCESSORY"]),
                "name": "Accessories",
                "created_at": now,
                "updated_at": now,
            },
            {"id": UUID(CATEGORY_IDS["TYRE"]), "name": "Tyres", "created_at": now, "updated_at": now},
        ],
    )
    op.create_index("ix_categories_name", "categories", ["name"], unique=True)

    op.add_column(
        "products",
        sa.Column("category_id", postgresql.UUID(as_uuid=True), nullable=True),
    )
    op.execute(
        sa.text(
            "UPDATE products SET category_id = CASE category::text "
            "WHEN 'OIL' THEN CAST(:oil AS uuid) "
            "WHEN 'ACCESSORY' THEN CAST(:accessory AS uuid) "
            "WHEN 'TYRE' THEN CAST(:tyre AS uuid) END"
        ).bindparams(
            oil=CATEGORY_IDS["OIL"],
            accessory=CATEGORY_IDS["ACCESSORY"],
            tyre=CATEGORY_IDS["TYRE"],
        )
    )
    op.drop_index("ix_products_category", table_name="products")
    op.drop_column("products", "category")
    op.alter_column("products", "category_id", nullable=False)
    op.create_foreign_key(
        "products_category_id_fkey",
        "products",
        "categories",
        ["category_id"],
        ["id"],
        ondelete="RESTRICT",
    )
    op.create_index("ix_products_category_id", "products", ["category_id"])
    op.execute("DROP TYPE product_category")


def downgrade() -> None:
    product_category = postgresql.ENUM(
        "OIL", "TYRE", "ACCESSORY", name="product_category", create_type=False
    )
    product_category.create(op.get_bind(), checkfirst=True)
    op.add_column(
        "products",
        sa.Column("category", product_category, nullable=True),
    )
    op.execute(
        "UPDATE products SET category = CASE categories.name "
        "WHEN 'Oil' THEN 'OIL' "
        "WHEN 'Accessories' THEN 'ACCESSORY' "
        "WHEN 'Tyres' THEN 'TYRE' END::product_category "
        "FROM categories WHERE products.category_id = categories.id"
    )
    op.alter_column("products", "category", nullable=False)
    op.drop_index("ix_products_category_id", table_name="products")
    op.drop_constraint("products_category_id_fkey", "products", type_="foreignkey")
    op.drop_column("products", "category_id")
    op.create_index("ix_products_category", "products", ["category"], unique=False)
    op.drop_index("ix_categories_name", table_name="categories")
    op.drop_table("categories")
