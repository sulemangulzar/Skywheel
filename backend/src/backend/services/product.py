from datetime import UTC, datetime
from math import ceil
from uuid import UUID

from fastapi import HTTPException, status
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.products import Product
from backend.repositories.product_repository import ProductRepository
from backend.schemas.product import (
    ProductAdminPage,
    ProductAdminQuery,
    ProductAdminResponse,
    ProductCreateRequest,
    ProductStatusRequest,
    ProductUpdateRequest,
    PublicProductPage,
    PublicProductResponse,
)


async def list_active_products(
    session: AsyncSession,
    search: str | None,
    category_id: UUID | None,
    brand_id: UUID | None,
    page: int,
    page_size: int,
    category: str | None = None,
    cursor: UUID | None = None,
    brand: str | None = None,
    width: int | None = None,
    profile: int | None = None,
    rim: int | None = None,
) -> PublicProductPage:
    products, total = await ProductRepository(session).search_active_products(
        search, category_id, brand_id, (page - 1) * page_size, page_size,
        category=category, cursor=cursor, brand=brand, width=width, profile=profile, rim=rim,
    )
    return PublicProductPage(
        items=[PublicProductResponse.model_validate(product) for product in products],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=ceil(total / page_size) if total else 0,
        next_cursor=products[-1].id if len(products) == page_size else None,
    )


async def list_admin_products(
    session: AsyncSession, query: ProductAdminQuery
) -> ProductAdminPage:
    products, total = await ProductRepository(session).search_products(
        query.search, query.category_id, query.brand_id, query.supplier_id, query.is_active,
        (query.page - 1) * query.page_size, query.page_size,
    )
    return ProductAdminPage(
        items=[ProductAdminResponse.model_validate(product) for product in products],
        total=total,
        page=query.page,
        page_size=query.page_size,
        total_pages=ceil(total / query.page_size) if total else 0,
    )


async def get_active_product(session: AsyncSession, product_id: UUID) -> PublicProductResponse:
    product = await ProductRepository(session).get_active_by_id(product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return PublicProductResponse.model_validate(product)


async def get_admin_product(session: AsyncSession, product_id: UUID) -> ProductAdminResponse:
    product = await ProductRepository(session).get_by_id(product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return ProductAdminResponse.model_validate(product)


async def create_product(
    session: AsyncSession, request: ProductCreateRequest
) -> ProductAdminResponse:
    repository = ProductRepository(session)
    if await repository.get_by_code(request.code):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Product code already exists")
    if request.brand_id is not None and not await repository.brand_exists(request.brand_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Brand not found")
    if not await repository.category_exists(request.category_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    if request.supplier_id is not None and not await repository.supplier_exists(request.supplier_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Supplier not found")
    product = Product(**request.model_dump())
    await repository.create(product)
    saved_product = await repository.get_by_id(product.id)
    return ProductAdminResponse.model_validate(saved_product)


async def update_product(
    session: AsyncSession, product_id: UUID, request: ProductUpdateRequest
) -> ProductAdminResponse:
    repository = ProductRepository(session)
    product = await repository.get_by_id(product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    changes = request.model_dump(exclude_unset=True)
    if "code" in changes:
        existing = await repository.get_by_code(changes["code"])
        if existing is not None and existing.id != product_id:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Product code already exists",
            )
    if (
        changes.get("brand_id") is not None
        and not await repository.brand_exists(changes["brand_id"])
    ):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Brand not found")
    if "category_id" in changes and not await repository.category_exists(changes["category_id"]):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    if (
        changes.get("supplier_id") is not None
        and not await repository.supplier_exists(changes["supplier_id"])
    ):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Supplier not found")

    for field, value in changes.items():
        setattr(product, field, value)
    product.updated_at = datetime.now(UTC)
    await repository.save(product)
    saved_product = await repository.get_by_id(product.id)
    return ProductAdminResponse.model_validate(saved_product)


async def delete_product(
    session: AsyncSession, product_id: UUID
) -> ProductAdminResponse:
    repository = ProductRepository(session)
    product = await repository.get_by_id(product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    product.is_active = False
    product.updated_at = datetime.now(UTC)
    await repository.save(product)
    saved_product = await repository.get_by_id(product.id)
    return ProductAdminResponse.model_validate(saved_product)


async def update_product_status(
    session: AsyncSession, product_id: UUID, request: ProductStatusRequest
) -> ProductAdminResponse:
    repository = ProductRepository(session)
    product = await repository.get_by_id(product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    product.is_active = request.is_active
    product.updated_at = datetime.now(UTC)
    await repository.save(product)
    saved_product = await repository.get_by_id(product.id)
    return ProductAdminResponse.model_validate(saved_product)
