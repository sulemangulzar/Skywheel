import pytest

from conftest import TEST_DATABASE_ENV, _test_database_url


def test_integration_database_requires_test_named_postgres_database(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv(
        TEST_DATABASE_ENV,
        "postgresql+asyncpg://user:password@localhost:5432/skywheels",
    )
    with pytest.raises(pytest.fail.Exception, match="ending in _test"):
        _test_database_url()


def test_integration_database_rejects_non_postgres_url(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv(
        TEST_DATABASE_ENV,
        "sqlite+aiosqlite:///skywheels_test",
    )
    with pytest.raises(pytest.fail.Exception, match="postgresql\\+asyncpg"):
        _test_database_url()
