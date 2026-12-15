from uuid import uuid4

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import text

pytestmark = pytest.mark.integration


@pytest.mark.asyncio
async def test_migrations_and_health_use_the_dedicated_database(
    integration_client,
) -> None:
    app, session = integration_client
    result = await session.exec(text("select current_database()"))
    assert str(result.scalar_one()).endswith("_test")

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/")

    assert response.status_code == 200
    assert response.json() == {"message": "running"}


@pytest.mark.asyncio
async def test_database_transaction_rolls_back_on_failure(integration_client) -> None:
    _, session = integration_client
    marker = f"rollback-{uuid4()}"
    await session.rollback()
    async with session.begin():
        await session.execute(
            text("create temporary table integration_rollback_marker (value text)")
        )
        await session.execute(
            text("insert into integration_rollback_marker values (:value)"),
            {"value": marker},
        )
        await session.rollback()

    result = await session.execute(
        text(
            "select to_regclass('pg_temp.integration_rollback_marker')"
        )
    )
    assert result.scalar_one() is None
