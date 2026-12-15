# Backend testing

Install the development dependencies and run the fast suite with:

```bash
uv sync --group dev
uv run --group dev pytest -q
```

PostgreSQL integration tests are opt-in and never use `DATABASE_URL`. Set
`SKYWHEELS_TEST_DATABASE_URL` to a dedicated local database whose name ends in
`_test`, for example:

```bash
export SKYWHEELS_TEST_DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/skywheels_test
uv run --group dev pytest -q -m integration
```

The integration fixture runs Alembic migrations against the dedicated test
database. It refuses non-PostgreSQL URLs and database names that do not end in
`_test`.
