# Skywheels backend

Start the backend with the project virtual environment:

```bash
uv run python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

Alternatively:

```bash
uv run backend
```

## Docker and Supabase

The Docker image runs the backend with Gunicorn and two Uvicorn workers. It has no bundled PostgreSQL or Redis service; configure the Supabase PostgreSQL connection and application settings through environment variables.

For local Compose use, create `backend/.env` (copy `.env.example`) and set at least:

```dotenv
DATABASE_URL=postgresql+asyncpg://postgres:<password>@<host>:5432/postgres?ssl=require
JWT_SECRET_KEY=<at-least-32-character-random-secret>
ENVIRONMENT=production
CORS_ORIGINS=["https://your-frontend.example"]
DOCS_ENABLED=false
REFRESH_COOKIE_SECURE=true
LOG_LEVEL=INFO
```

Production rejects short or missing JWT secrets, HTTP CORS origins, wildcard CORS origins, insecure authentication cookies, SQL echo, and enabled API documentation. CORS origins must be exact HTTPS origins; an empty list is locked down but prevents browser clients from calling the API. Never log access or refresh token values, passwords, cookie headers, or database URLs.

The public storefront keeps its cart in browser `localStorage` and submits product IDs and quantities to `POST /api/v1/checkout`. The backend verifies product availability and stock and calculates prices; it does not persist a separate guest cart.

Use the Supabase connection string and pooler mode appropriate for the deployment. Keep `.env` out of version control. On GCP, configure these values as runtime environment variables or secrets; deploy the backend image on its own, without Compose-managed databases or cache services.

Build and run locally with Compose:

```bash
docker compose up --build -d
```

Run database migrations against the configured Supabase database before deploying a new schema version. The guest-cart removal migration drops `carts` and `cart_items` and permanently deletes any remaining server-side cart data. The category migration creates seeded category rows and converts product create/update/filter requests to use `category_id`; product responses continue to include the category name and now also return `category_id`. Fetch the IDs from `GET /api/v1/categories`.

```bash
docker compose run --rm --entrypoint alembic backend -c src/backend/alembic.ini upgrade head
```