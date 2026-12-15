import secrets
from hmac import compare_digest

from fastapi import APIRouter, Cookie, HTTPException, Request, Response, status

from backend.core.config import settings
from backend.core.rate_limit import limiter
from backend.dependencies import CurrentAdmin, SessionDep
from backend.schemas.auth import (
    AdminLoginAdmin,
    AdminLoginResponse,
    AuthMessageResponse,
    LoginRequest,
    RefreshTokenResponse,
)
from backend.services.auth import (
    authenticate_admin,
    logout_admin,
    refresh_admin_token,
)

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])
CSRF_COOKIE = "csrf_token"
CSRF_HEADER = "X-CSRF-Token"


def _set_csrf_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=CSRF_COOKIE,
        value=token,
        httponly=False,
        secure=settings.refresh_cookie_secure,
        samesite=settings.refresh_cookie_samesite,
        max_age=settings.refresh_token_expire_days * 24 * 60 * 60,
        path="/",
    )


def _require_csrf(request: Request, csrf_token: str | None) -> None:
    header_token = request.headers.get(CSRF_HEADER)
    if not csrf_token or not header_token or not compare_digest(csrf_token, header_token):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="CSRF validation failed",
        )



@router.post("/login", response_model=AdminLoginResponse)
@limiter.limit("5/minute")
async def login(
    request: Request,
    credentials: LoginRequest,
    response: Response,
    session: SessionDep,
) -> AdminLoginResponse:
    result = await authenticate_admin(session, credentials.email, credentials.password)

    _set_csrf_cookie(response, secrets.token_urlsafe(32))
    response.set_cookie(
        key="refresh_token",
        value=result.refresh_token,
        httponly=True,
        secure=settings.refresh_cookie_secure,
        samesite=settings.refresh_cookie_samesite,
        max_age=settings.refresh_token_expire_days * 24 * 60 * 60,
        path="/",
    )
    return AdminLoginResponse(
        access_token=result.access_token,
        admin=result.admin,
    )


@router.get("/me", response_model=AdminLoginAdmin)
async def current_admin(current_admin: CurrentAdmin) -> AdminLoginAdmin:
    return AdminLoginAdmin.model_validate(current_admin)


@router.post("/refresh", response_model=RefreshTokenResponse)
@limiter.limit("20/minute")
async def refresh(
    request: Request,
    response: Response,
    session: SessionDep,
    refresh_token: str | None = Cookie(default=None),
    csrf_token: str | None = Cookie(default=None),
) -> RefreshTokenResponse:
    _require_csrf(request, csrf_token)
    if refresh_token is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token is required",
        )

    result = await refresh_admin_token(session, refresh_token)
    response.set_cookie(
        key="refresh_token",
        value=result.refresh_token,
        httponly=True,
        secure=settings.refresh_cookie_secure,
        samesite=settings.refresh_cookie_samesite,
        max_age=settings.refresh_token_expire_days * 24 * 60 * 60,
        path="/",
    )
    return RefreshTokenResponse(access_token=result.access_token)



@router.post("/logout", response_model=AuthMessageResponse)
async def logout(
    request: Request,
    response: Response,
    session: SessionDep,
    refresh_token: str | None = Cookie(default=None),
    csrf_token: str | None = Cookie(default=None),
) -> AuthMessageResponse:
    _require_csrf(request, csrf_token)
    if refresh_token is None:
        response.delete_cookie(
            key="refresh_token",
            secure=settings.refresh_cookie_secure,
            httponly=True,
            samesite=settings.refresh_cookie_samesite,
            path="/",
        )
        response.delete_cookie(key=CSRF_COOKIE, path="/")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token is required",
        )

    await logout_admin(session, refresh_token)
    response.delete_cookie(
        key="refresh_token",
        secure=settings.refresh_cookie_secure,
        httponly=True,
        samesite=settings.refresh_cookie_samesite,
        path="/",
    )
    response.delete_cookie(key=CSRF_COOKIE, path="/")
    return AuthMessageResponse(message="Logged out successfully")