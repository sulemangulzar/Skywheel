"""Add UUID4 fields

Revision ID: 1f5b5c336390
Revises: b7d12fcd873c
Create Date: 2026-11-16 13:26:41.431143

"""
from typing import Sequence, Union

from alembic import op
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = '1f5b5c336390'
down_revision: Union[str, Sequence[str], None] = 'b7d12fcd873c'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Convert integer identifiers to deterministic UUIDs without breaking links."""
    foreign_keys = {
        "admin_sessions": ["admin_sessions_admin_id_fkey"],
        "products": ["products_brand_id_fkey"],
        "cart_items": ["cart_items_cart_id_fkey", "cart_items_product_id_fkey"],
        "order_status_history": ["order_status_history_order_id_fkey"],
        "order_items": ["order_items_order_id_fkey", "order_items_product_id_fkey"],
        "product_images": ["product_images_product_id_fkey"],
        "tyre_specifications": ["tyre_specifications_product_id_fkey"],
    }
    for table, constraints in foreign_keys.items():
        for constraint in constraints:
            op.drop_constraint(constraint, table, type_="foreignkey")

    columns = {
        "admin_sessions": ("id", "admin_id"),
        "admins": ("id",),
        "brands": ("id",),
        "cart_items": ("id", "cart_id", "product_id"),
        "carts": ("id",),
        "order_items": ("id", "order_id", "product_id"),
        "order_status_history": ("id", "order_id"),
        "orders": ("id",),
        "product_images": ("id", "product_id"),
        "products": ("id", "brand_id"),
        "suppliers": ("id",),
        "tyre_specifications": ("id", "product_id"),
    }
    for table, table_columns in columns.items():
        op.alter_column(table, "id", server_default=None)
        for column in table_columns:
            op.alter_column(
                table,
                column,
                existing_type=postgresql.INTEGER(),
                type_=postgresql.UUID(as_uuid=False),
                existing_nullable=False,
                postgresql_using=f"md5({column}::text)::uuid",
            )

    op.create_foreign_key(
        "admin_sessions_admin_id_fkey", "admin_sessions", "admins", ["admin_id"], ["id"], ondelete="CASCADE"
    )
    op.create_foreign_key("products_brand_id_fkey", "products", "brands", ["brand_id"], ["id"])
    op.create_foreign_key("cart_items_cart_id_fkey", "cart_items", "carts", ["cart_id"], ["id"], ondelete="CASCADE")
    op.create_foreign_key("cart_items_product_id_fkey", "cart_items", "products", ["product_id"], ["id"])
    op.create_foreign_key("order_status_history_order_id_fkey", "order_status_history", "orders", ["order_id"], ["id"], ondelete="CASCADE")
    op.create_foreign_key("order_items_order_id_fkey", "order_items", "orders", ["order_id"], ["id"])
    op.create_foreign_key("order_items_product_id_fkey", "order_items", "products", ["product_id"], ["id"])
    op.create_foreign_key("product_images_product_id_fkey", "product_images", "products", ["product_id"], ["id"], ondelete="CASCADE")
    op.create_foreign_key("tyre_specifications_product_id_fkey", "tyre_specifications", "products", ["product_id"], ["id"], ondelete="CASCADE")


def downgrade() -> None:
    raise NotImplementedError("UUID migration cannot safely restore integer identifiers")
