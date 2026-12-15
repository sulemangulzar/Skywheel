from math import ceil
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import selectinload
from sqlmodel import or_, select
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.products import Product
from backend.schemas.inventory import (
    InventoryAdjustmentRequest,
    InventoryPage,
    InventoryResponse,
)


def _status(product: Product) -> str:
    if product.quantity == 0:
        return "OUT_OF_STOCK"
    if product.quantity <= product.alert_quantity:
        return "LOW_STOCK"
    return "IN_STOCK"


def _response(product: Product) -> InventoryResponse:
    return InventoryResponse(
        id=product.id,
        name=product.name,
        code=product.code,
        category_id=product.category_id,
        category=product.category_record.name,
        brand=product.brand.name if product.brand else None,
        quantity=product.quantity,
        alert_quantity=product.alert_quantity,
        stock_status=_status(product),
    )


async def list_inventory(session: AsyncSession, search: str | None, category_id: UUID | None,
                         brand_id: UUID | None, low_stock: bool, page: int, page_size: int) -> InventoryPage:
    filters = []
    if search:
        pattern = f"%{search}%"
        filters.append(or_(Product.name.ilike(pattern), Product.code.ilike(pattern)))
    if category_id is not None:
        filters.append(Product.category_id == category_id)
    if brand_id is not None:
        filters.append(Product.brand_id == brand_id)
    if low_stock:
        filters.append(Product.quantity <= Product.alert_quantity)
    statement = select(Product).options(
            selectinload(Product.brand), selectinload(Product.category_record)
        ).where(*filters)
    count_statement = select(func.count()).select_from(Product).where(*filters)
    result = await session.exec(statement.order_by(Product.id).offset((page - 1) * page_size).limit(page_size))
    count = (await session.exec(count_statement)).one()
    return InventoryPage(items=[_response(product) for product in result.all()], total=count,
                         page=page, page_size=page_size, total_pages=ceil(count / page_size) if count else 0)


async def get_inventory(session: AsyncSession, product_id: UUID) -> InventoryResponse:
    result = await session.exec(
        select(Product)
        .options(selectinload(Product.brand), selectinload(Product.category_record))
        .where(Product.id == product_id)
    )
    product = result.one_or_none()
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return _response(product)


async def adjust_inventory(
    session: AsyncSession,
    product_id: UUID,
    request: InventoryAdjustmentRequest,
    actor_admin_id: UUID | None = None,
) -> InventoryResponse:
    result = await session.exec(
        select(Product)
        .options(selectinload(Product.brand), selectinload(Product.category_record))
        .where(Product.id == product_id)
        .with_for_update()
    )
    product = result.one_or_none()
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    if request.adjustment_type in {"ADD", "REMOVE"} and request.quantity == 0:
        raise HTTPException(status_code=422, detail="ADD and REMOVE quantity must be positive")
    new_quantity = {"ADD": product.quantity + request.quantity,
                    "REMOVE": product.quantity - request.quantity,
                    "SET": request.quantity}[request.adjustment_type]
    if new_quantity < 0:
        raise HTTPException(status_code=409, detail="Insufficient stock")
    product.quantity = new_quantity
    await session.commit()
    await session.refresh(product)
    return _response(product)
