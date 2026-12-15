"""Hash stored refresh tokens and index refresh-session lookups.

Revision ID: b2c4d6e8f0a1
Revises: a1b3c5d7e9f0
"""
from collections.abc import Sequence

from alembic import op

revision: str = "b2c4d6e8f0a1"
down_revision: str | Sequence[str] | None = "a1b3c5d7e9f0"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS pgcrypto")
    # A historical login may have created duplicate token rows. Keep the newest
    # session only, then convert legacy JWT values to digests.
    op.execute(
        "DELETE FROM admin_sessions older USING admin_sessions newer "
        "WHERE older.refresh_token = newer.refresh_token "
        "AND (older.created_at, older.id::text) < (newer.created_at, newer.id::text)"
    )
    # Existing records contain JWTs; convert them once before application code
    # starts writing SHA-256 digests for new and rotated tokens.
    op.execute(
        "UPDATE admin_sessions SET refresh_token = encode(digest(refresh_token, 'sha256'), 'hex') "
        "WHERE length(refresh_token) > 64"
    )
    op.create_index("ix_admin_sessions_refresh_token", "admin_sessions", ["refresh_token"], unique=True)


def downgrade() -> None:
    op.drop_index("ix_admin_sessions_refresh_token", table_name="admin_sessions")
