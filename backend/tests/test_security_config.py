import pytest

from backend.core.config import Settings
from backend.db.session import engine


def test_database_engine_does_not_log_bound_parameters() -> None:
    assert engine.echo is False


def test_authentication_cookie_is_secure_by_default() -> None:
    settings = Settings(
        database_url="postgresql+asyncpg://test",
        environment="test",
        docs_enabled=False,
        jwt_secret_key="t" * 32,
    )
    assert settings.refresh_cookie_secure is True


def test_local_development_can_explicitly_use_http_cookies_and_sql_echo() -> None:
    settings = Settings(
        database_url="postgresql+asyncpg://test",
        environment="development",
        docs_enabled=False,
        refresh_cookie_secure=False,
        sql_echo=True,
        jwt_secret_key="t" * 32,
    )
    assert settings.refresh_cookie_secure is False
    assert settings.sql_echo is True


@pytest.mark.parametrize(
    ("field", "value"),
    [("refresh_cookie_secure", False), ("sql_echo", True)],
)
def test_production_rejects_insecure_or_verbose_settings(
    field: str, value: bool
) -> None:
    with pytest.raises(ValueError):
        Settings(
            database_url="postgresql+asyncpg://test",
            environment="production",
            docs_enabled=False,
            jwt_secret_key="t" * 32,
            **{field: value},
        )


def test_production_requires_strong_secret_and_explicit_https_cors() -> None:
    with pytest.raises(ValueError):
        Settings(
            database_url="postgresql+asyncpg://test",
            environment="production",
            docs_enabled=False,
            jwt_secret_key="short",
            cors_origins=["http://localhost:5173"],
        )

    configured = Settings(
        database_url="postgresql+asyncpg://test",
        environment="production",
        docs_enabled=False,
        jwt_secret_key="t" * 32,
        cors_origins=["https://shop.example.com"],
    )
    assert configured.cors_origins == ["https://shop.example.com"]


def test_cors_rejects_wildcards_with_credentials() -> None:
    with pytest.raises(ValueError, match="cannot contain"):
        Settings(
            database_url="postgresql+asyncpg://test",
            environment="development",
            docs_enabled=False,
            jwt_secret_key="t" * 32,
            cors_origins=["*"],
        )


def test_auth_cookie_samesite_none_requires_secure() -> None:
    with pytest.raises(ValueError, match="SameSite=None"):
        Settings(
            database_url="postgresql+asyncpg://test",
            environment="development",
            docs_enabled=False,
            jwt_secret_key="t" * 32,
            refresh_cookie_secure=False,
            refresh_cookie_samesite="none",
        )
