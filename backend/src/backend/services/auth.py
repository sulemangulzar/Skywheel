from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from uuid import UUID

import jwt
from fastapi import HTTPException, status

from sqlmodel.ext.asyncio.session import AsyncSession

from backend.core.config import settings
from backend.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,

    hash_refresh_token,
    verify_password,
)
from backend.models.admin_sessions import AdminSession
from backend.models.admins import Admin
from backend.repositories.admin_repository import AdminRepository


@dataclass(frozen=True)
class AdminLoginResult:
    admin: Admin
    access_token: str
    refresh_token: str


@dataclass(frozen=True)
class RefreshTokenResult:
    access_token: str
    refresh_token: str


async def authenticate_admin(
    session: AsyncSession, email: str, password: str
) -> AdminLoginResult:
    admin = await AdminRepository(session).get_by_email(email)
    if admin is None or not verify_password(password, admin.password_hash) or not admin.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if admin.id is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Invalid admin record",
        )

    refresh_token = create_refresh_token(admin.id)
    session.add(
        AdminSession(
            admin_id=admin.id,
            refresh_token=hash_refresh_token(refresh_token),
            expires_at=datetime.now(UTC)
            + timedelta(days=settings.refresh_token_expire_days),
        )
    )
    await session.commit()

    return AdminLoginResult(
        admin=admin,
        access_token=create_access_token(admin.id),
        refresh_token=refresh_token,
    )


async def list_admins(session: AsyncSession) -> list[Admin]:
    return await AdminRepository(session).get_all()



async def logout_admin(session: AsyncSession, refresh_token: str) -> None:
    try:
        decode_token(refresh_token, expected_token_type="refresh")
    except (jwt.PyJWTError, RuntimeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate refresh token",
        ) from None

    if not await AdminRepository(session).revoke_session_by_token(refresh_token):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate refresh token",
        )


async def refresh_admin_token(
    session: AsyncSession, refresh_token: str) -> RefreshTokenResult:
    try:
        payload = decode_token(refresh_token, expected_token_type="refresh")
        admin_id = UUID(str(payload.get("admin_id")))
    except (jwt.PyJWTError, RuntimeError, ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate refresh token",
        ) from None

    repository = AdminRepository(session)
    admin_session = await repository.get_session_by_token(refresh_token)
    if (
        admin_session is None
        or admin_session.expires_at <= datetime.now(UTC)
        or admin_session.admin_id != admin_id
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate refresh token",
        )

    admin = await repository.get_by_id(admin_id)
    if admin is None or not admin.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate refresh token",
        )

    new_refresh_token = create_refresh_token(admin_id)
    admin_session.refresh_token = hash_refresh_token(new_refresh_token)
    admin_session.expires_at = datetime.now(UTC) + timedelta(
        days=settings.refresh_token_expire_days
    )
    admin_session.updated_at = datetime.now(UTC)
    await session.commit()

    return RefreshTokenResult(
        access_token=create_access_token(admin_id),
        refresh_token=new_refresh_token,
    )
