"""Enforce active super admin accounts.

Revision ID: 3c4e8f1a2b7d
Revises: 1f5b5c336390
Create Date: 2026-11-16 14:16:00.000000

"""
from typing import Sequence, Union

from alembic import op


revision: str = "3c4e8f1a2b7d"
down_revision: Union[str, Sequence[str], None] = "1f5b5c336390"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_check_constraint(
        "ck_admin_super_admin_active",
        "admins",
        "role <> 'SUPER_ADMIN' OR is_active = TRUE",
    )


def downgrade() -> None:
    op.drop_constraint("ck_admin_super_admin_active", "admins", type_="check")