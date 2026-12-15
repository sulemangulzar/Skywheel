# 1. Start from a lightweight official Python image (matches pyproject.toml >=3.13)
FROM python:3.13-slim

# 2. Copy uv binary for fast, reproducible dependency installation
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

# 3. Prevent Python from writing .pyc files and buffer logs for Cloud Run
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy

# 4. Set working folder inside the container
WORKDIR /app

# 5. Install dependencies first (cached by Docker if pyproject.toml/uv.lock haven't changed)
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

# 6. Copy your backend code into the container
COPY . .

# 7. Security best practice: run as a non-root user
RUN useradd --create-home --uid 10001 appuser \
    && chown -R appuser:appuser /app
USER appuser

EXPOSE 8080

# 8. Start Uvicorn on Cloud Run's dynamic PORT (default 8080)
CMD exec .venv/bin/uvicorn backend.main:app --app-dir src --host 0.0.0.0 --port ${PORT:-8080} --proxy-headers --forwarded-allow-ips='*'
