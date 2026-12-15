from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, File, Query, Request, UploadFile, status

from backend.core.rate_limit import limiter

from backend.dependencies import AdminOrSuperAdmin, SessionDep
from backend.schemas.product import (
    ProductAdminPage,
    ProductAdminQuery,
    ProductAdminResponse,
    ProductCreateRequest,
    ProductImageReorderRequest,
    ProductImageResponse,
    ProductStatusRequest,
    ProductUpdateRequest,
    PublicProductPage,
    PublicProductResponse,
)
from backend.services.product import (
    create_product,
    delete_product,
    get_active_product,
    get_admin_product,
    list_active_products,
    list_admin_products,
    update_product,
    update_product_status,
)
from backend.services.product_image import (
    delete_product_image,
    get_product_image,
    list_product_images,
    reorder_product_images,
    upload_product_image,
)

router = APIRouter(prefix="/api/v1/products", tags=["products"])
admin_router = APIRouter(prefix="/api/v1/admin/products", tags=["admin-products"])


@admin_router.post("/{product_id}/images", response_model=ProductImageResponse, status_code=status.HTTP_201_CREATED)
async def upload_admin_product_image(
    product_id: UUID,
    session: SessionDep,
    _: AdminOrSuperAdmin,
    image: Annotated[UploadFile, File(...)],
) -> ProductImageResponse:
    return await upload_product_image(session, product_id, image)


@admin_router.get("/{product_id}/images", response_model=list[ProductImageResponse])
async def list_admin_product_images(
    product_id: UUID, session: SessionDep, _: AdminOrSuperAdmin
) -> list[ProductImageResponse]:
    return await list_product_images(session, product_id)


@admin_router.get("/{product_id}/images/{image_id}", response_model=ProductImageResponse)
async def get_admin_product_image(
    product_id: UUID, image_id: UUID, session: SessionDep, _: AdminOrSuperAdmin
) -> ProductImageResponse:
    return await get_product_image(session, product_id, image_id)


@admin_router.delete("/{product_id}/images/{image_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_admin_product_image(
    product_id: UUID, image_id: UUID, session: SessionDep, _: AdminOrSuperAdmin
) -> None:
    await delete_product_image(session, product_id, image_id)


@admin_router.patch("/{product_id}/images/reorder", response_model=list[ProductImageResponse])
async def reorder_admin_product_images(
    product_id: UUID,
    request: ProductImageReorderRequest,
    session: SessionDep,
    _: AdminOrSuperAdmin,
) -> list[ProductImageResponse]:
    return await reorder_product_images(session, product_id, request)


@router.get("", response_model=PublicProductPage)
@limiter.limit("60/minute")
async def list_products(
    request: Request,
    session: SessionDep,
    search: str | None = None,
    category: str | None = None,
    category_id: UUID | None = None,
    brand_id: UUID | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    cursor: UUID | None = None,
    brand: str | None = Query(default=None, max_length=100),
    width: int | None = Query(default=None, ge=1, le=1000),
    profile: int | None = Query(default=None, ge=1, le=100),
    rim: int | None = Query(default=None, ge=1, le=100),
) -> PublicProductPage:
    return await list_active_products(
        session, search, category_id, brand_id, page, page_size,
        category=category, cursor=cursor, brand=brand, width=width, profile=profile, rim=rim,
    )



@router.get("/search", response_model=PublicProductPage)
@limiter.limit("60/minute")
async def search_products(
    request: Request,
    session: SessionDep,
    search: str | None = None,
    category: str | None = None,
    category_id: UUID | None = None,
    brand_id: UUID | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    cursor: UUID | None = None,
    brand: str | None = Query(default=None, max_length=100),
    width: int | None = Query(default=None, ge=1, le=1000),
    profile: int | None = Query(default=None, ge=1, le=100),
    rim: int | None = Query(default=None, ge=1, le=100),
) -> PublicProductPage:
    return await list_active_products(
        session, search, category_id, brand_id, page, page_size,
        category=category, cursor=cursor, brand=brand, width=width, profile=profile, rim=rim,
    )



@router.get("/{product_id}", response_model=PublicProductResponse)
@limiter.limit("60/minute")
async def product_details(request: Request, product_id: UUID, session: SessionDep) -> PublicProductResponse:
    return await get_active_product(session, product_id)


@admin_router.post(
    "",
    response_model=ProductAdminResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_admin_product(
    request: ProductCreateRequest,
    session: SessionDep,
    _: AdminOrSuperAdmin,
) -> ProductAdminResponse:
    return await create_product(session, request)

@admin_router.get("", response_model=ProductAdminPage)
async def list_admin_products_route(
    session: SessionDep,
    _: AdminOrSuperAdmin,
    search: str | None = None,
    category_id: UUID | None = None,
    brand_id: UUID | None = None,
    supplier_id: UUID | None = None,
    is_active: bool | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
) -> ProductAdminPage:
    query = ProductAdminQuery(
        search=search, category_id=category_id, brand_id=brand_id,
        supplier_id=supplier_id, is_active=is_active, page=page, page_size=page_size,
    )
    return await list_admin_products(session, query)


@admin_router.get("/search", response_model=ProductAdminPage)
async def search_admin_products_route(
    session: SessionDep,
    _: AdminOrSuperAdmin,
    search: str | None = None,
    category_id: UUID | None = None,
    brand_id: UUID | None = None,
    supplier_id: UUID | None = None,
    is_active: bool | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
) -> ProductAdminPage:
    query = ProductAdminQuery(
        search=search, category_id=category_id, brand_id=brand_id,
        supplier_id=supplier_id, is_active=is_active, page=page, page_size=page_size,
    )
    return await list_admin_products(session, query)


@admin_router.get("/{product_id}", response_model=ProductAdminResponse)
async def admin_product_details(
    product_id: UUID,
    session: SessionDep,
    _: AdminOrSuperAdmin,
) -> ProductAdminResponse:
    return await get_admin_product(session, product_id)


@admin_router.patch("/{product_id}", response_model=ProductAdminResponse)
async def update_admin_product(
    product_id: UUID,
    request: ProductUpdateRequest,
    session: SessionDep,
    _: AdminOrSuperAdmin,
) -> ProductAdminResponse:
    return await update_product(session, product_id, request)


@admin_router.delete("/{product_id}", response_model=ProductAdminResponse)
async def delete_admin_product(
    product_id: UUID,
    session: SessionDep,
    _: AdminOrSuperAdmin,
) -> ProductAdminResponse:
    return await delete_product(session, product_id)


@admin_router.patch("/{product_id}/status", response_model=ProductAdminResponse)
async def update_admin_product_status(
    product_id: UUID,
    request: ProductStatusRequest,
    session: SessionDep,
    _: AdminOrSuperAdmin,
) -> ProductAdminResponse:
    return await update_product_status(session, product_id, request)