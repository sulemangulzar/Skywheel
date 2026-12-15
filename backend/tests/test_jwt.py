from uuid import uuid4

import jwt

from backend.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
)


def test_access_and_refresh_tokens_have_distinct_types(monkeypatch) -> None:
    monkeypatch.setattr(
        "backend.core.security.settings.jwt_secret_key",
        "test-jwt-secret-with-at-least-32-characters",
    )
    monkeypatch.setattr(
        "backend.core.security.settings.jwt_algorithm",
        "HS256",
    )
    admin_id = uuid4()

    access = create_access_token(admin_id)
    refresh = create_refresh_token(admin_id)

    assert decode_token(access, "access")["admin_id"] == str(admin_id)
    assert decode_token(refresh, "refresh")["admin_id"] == str(admin_id)
    assert decode_token(access)["token_type"] == "access"
    assert decode_token(refresh)["token_type"] == "refresh"

    try:
        decode_token(access, "refresh")
    except jwt.InvalidTokenError:
        pass
    else:
        raise AssertionError("Access token was accepted as a refresh token")
