import logging

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
# from scalar_fastapi import get_scalar_api_reference

from backend.api.v1.routers import (
    admin_admins_router,
    admin_dashboard_router,
    admin_orders_router,
    admin_products_router,
    auth_router,
    brands_router,
    admin_categories_router,
    categories_router,
    checkout_router,
    inventory_router,
    public_products_router,
    public_brands_router,
    suppliers_router,
    public_tyre_specifications_router,
    tyre_specifications_router,

)
from backend.core.config import settings
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from backend.core.rate_limit import limiter

logging.basicConfig(
    level=getattr(logging, settings.log_level),
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)

app = FastAPI(
    title="Skywheel API",
    description="FastAPI backend with CRUD endpoints",
    version="1.0.0",
    docs_url="/docs" if settings.docs_enabled else None,
    redoc_url=None,
    # openapi_url="/openapi.json" if settings.docs_enabled else None,
)


app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

logger = logging.getLogger(__name__)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    return response


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={"detail": "Invalid request parameters", "errors": exc.errors()},
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})

app.include_router(auth_router)
app.include_router(admin_admins_router)
app.include_router(admin_dashboard_router)
app.include_router(brands_router)
app.include_router(public_brands_router)
app.include_router(categories_router)
app.include_router(admin_categories_router)
app.include_router(suppliers_router)
app.include_router(tyre_specifications_router)
app.include_router(public_tyre_specifications_router)

app.include_router(public_products_router)
app.include_router(admin_products_router)
app.include_router(checkout_router)
app.include_router(admin_orders_router)
app.include_router(inventory_router)


# @app.get("/scalar", include_in_schema=False)
# async def scalar_documentation():
#     if not settings.docs_enabled:
#         raise HTTPException(status_code=404, detail="Not found")
#     return get_scalar_api_reference(
#         openapi_url=app.openapi_url,
#         title=app.title,
#     )

@app.get("/health")
def health():
    return {"message": "running"}


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=(
        r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$"
        if settings.environment == "development"
        else None
    ),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key", "X-CSRF-Token"],
)
