from backend.api.v1.routers.admins import router as admin_admins_router
from backend.api.v1.routers.dashboard import router as admin_dashboard_router
from backend.api.v1.routers.auth import router as auth_router
from backend.api.v1.routers.brands import public_router as public_brands_router
from backend.api.v1.routers.brands import router as brands_router
from backend.api.v1.routers.categories import (
    admin_router as admin_categories_router,
    router as categories_router,
)
from backend.api.v1.routers.inventory import router as inventory_router
from backend.api.v1.routers.orders import admin_router as admin_orders_router
from backend.api.v1.routers.orders import public_router as checkout_router
from backend.api.v1.routers.products import admin_router as admin_products_router
from backend.api.v1.routers.products import router as public_products_router
from backend.api.v1.routers.suppliers import router as suppliers_router
from backend.api.v1.routers.tyre_specifications import (
    public_router as public_tyre_specifications_router,
    router as tyre_specifications_router,
)


__all__ = [
    "admin_admins_router",
    "admin_dashboard_router",
    "admin_orders_router",
    "admin_products_router",
    "auth_router",
    "brands_router",
    "public_brands_router",
    "admin_categories_router",
    "categories_router",
    "checkout_router",
    "inventory_router",
    "public_products_router",
    "suppliers_router",
    "public_tyre_specifications_router",
    "tyre_specifications_router",

]