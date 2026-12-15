from datetime import UTC, datetime, timedelta
from hashlib import sha256
from typing import Any
from uuid import UUID

import jwt
from passlib.context import CryptContext

from backend.core.config import settings


password_context = CryptContext(schemes=["argon2"], deprecated="auto")


def hash_password(password: str) -> str:
    """Return a secure Argon2id hash for an admin password."""
    return password_context.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    """Return whether a plaintext password matches its stored hash."""
    return password_context.verify(password, password_hash)


def hash_refresh_token(token: str) -> str:
    """Hash a refresh bearer token before storing or comparing it."""
    return sha256(token.encode("utf-8")).hexdigest()


def create_access_token(admin_id: UUID) -> str:
    """Create a short-lived JWT for authorizing admin API requests."""
    return _create_token(
        admin_id=admin_id,
        token_type="access",
        expires_delta=timedelta(minutes=settings.access_token_expire_minutes),
    )


def create_refresh_token(admin_id: UUID) -> str:
    """Create a longer-lived JWT used to obtain a new access token."""
    return _create_token(
        admin_id=admin_id,
        token_type="refresh",
        expires_delta=timedelta(days=settings.refresh_token_expire_days),
    )


def decode_token(token: str, expected_token_type: str | None = None) -> dict[str, Any]:
    """Decode and validate a JWT, optionally requiring its token type."""
    payload = jwt.decode(
        token,
        _jwt_secret_key(),
        algorithms=[settings.jwt_algorithm],
    )
    try:
        UUID(str(payload.get("admin_id")))
    except (AttributeError, ValueError, TypeError):
        raise jwt.InvalidTokenError("Token has no valid admin ID")
    token_type = payload.get("token_type")
    if token_type not in {"access", "refresh"}:
        raise jwt.InvalidTokenError("Token has no valid token type")
    if expected_token_type is not None and token_type != expected_token_type:
        raise jwt.InvalidTokenError("Unexpected token type")
    return payload


def _create_token(admin_id: UUID, token_type: str, expires_delta: timedelta) -> str:
    now = datetime.now(UTC)
    payload = {
        "admin_id": str(admin_id),
        "token_type": token_type,
        "iat": now,
        "exp": now + expires_delta,
    }
    return jwt.encode(payload, _jwt_secret_key(), algorithm=settings.jwt_algorithm)


def _jwt_secret_key() -> str:
    if not settings.jwt_secret_key:
        raise RuntimeError("JWT_SECRET_KEY must be configured")
    return settings.jwt_secret_key