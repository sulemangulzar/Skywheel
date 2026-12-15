import os
import subprocess
import sys
from collections.abc import AsyncIterator, Iterator
from pathlib import Path

import pytest
from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    async_sessionmaker,
    create_async_engine,
)
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.dependencies.database import get_session
from backend.main import app

TEST_DATABASE_ENV = "SKYWHEELS_TEST_DATABASE_URL"
BACKEND_ROOT = Path(__file__).resolve().parents[1]


def _test_database_url() -> str:
    value = os.getenv(TEST_DATABASE_ENV)
    if not value:
        pytest.skip(
            f"{TEST_DATABASE_ENV} is not configured; integration tests are skipped"
        )
    url = make_url(value)
    database = url.database or ""
    if not database.endswith("_test") or database in {"test", "postgres"}:
        pytest.fail(
            f"{TEST_DATABASE_ENV} must point to a dedicated database ending in _test"
        )
    if url.drivername != "postgresql+asyncpg":
        pytest.fail(f"{TEST_DATABASE_ENV} must use postgresql+asyncpg")
    return value


def _run_migration(url: str, action: str) -> None:
    env = os.environ.copy()
    env["DATABASE_URL"] = url
    subprocess.run(
        [
            sys.executable,
            "-m",
            "alembic",
            "-c",
            "src/backend/alembic.ini",
            action,
            "head" if action == "upgrade" else "base",
        ],
        cwd=BACKEND_ROOT,
        env=env,
        check=True,
        capture_output=True,
        text=True,
    )


@pytest.fixture(scope="session")
def migrated_test_database() -> Iterator[str]:
    url = _test_database_url()
    try:
        _run_migration(url, "upgrade")
        yield url
    finally:
        # UUID migrations cannot be safely downgraded. Keep this dedicated
        # test database migrated for isolated re-runs and clean it per test.
        pass


@pytest.fixture
async def integration_engine(
    migrated_test_database: str,
) -> AsyncIterator[AsyncEngine]:
    engine = create_async_engine(migrated_test_database, pool_pre_ping=True)
    try:
        yield engine
    finally:
        await engine.dispose()


@pytest.fixture
async def integration_client(
    integration_engine: AsyncEngine,
) -> AsyncIterator[tuple[object, AsyncSession]]:
    session_factory = async_sessionmaker(
        integration_engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autoflush=False,
    )

    async def override_session() -> AsyncIterator[AsyncSession]:
        async with session_factory() as session:
            yield session

    app.dependency_overrides[get_session] = override_session
    async with session_factory() as session:
        try:
            yield app, session
        finally:
            app.dependency_overrides.pop(get_session, None)
