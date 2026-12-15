from typing import Annotated
from uuid import UUID

import jwt

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from backend.core.security import decode_token
from backend.dependencies.database import SessionDep
from backend.models.admins import Admin, AdminRole
from backend.repositories.admin_repository import AdminRepository

bearer_scheme = HTTPBearer(auto_error=False)


def authentication_error() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )


async def get_current_admin(
    session: SessionDep,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> Admin:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise authentication_error()

    try:
        payload = decode_token(credentials.credentials, expected_token_type="access")
    except (jwt.PyJWTError, RuntimeError):
        raise authentication_error() from None

    try:
        admin_id = UUID(str(payload.get("admin_id")))
    except (AttributeError, ValueError, TypeError):
        raise authentication_error()

    admin = await AdminRepository(session).get_by_id(admin_id)
    if admin is None or not admin.is_active:
        raise authentication_error()
    return admin


CurrentAdmin = Annotated[Admin, Depends(get_current_admin)]


def authorization_error() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Insufficient permissions",
    )


async def require_super_admin(admin: CurrentAdmin) -> Admin:
    if admin.role != AdminRole.SUPER_ADMIN:
        raise authorization_error()
    return admin


async def require_admin_or_super_admin(admin: CurrentAdmin) -> Admin:
    if admin.role not in {AdminRole.ADMIN, AdminRole.SUPER_ADMIN}:
        raise authorization_error()
    return admin


SuperAdmin = Annotated[Admin, Depends(require_super_admin)]
AdminOrSuperAdmin = Annotated[Admin, Depends(require_admin_or_super_admin)]