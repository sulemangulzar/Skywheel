from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Query

from backend.dependencies import AdminOrSuperAdmin, SessionDep
from backend.schemas.inventory import (
    InventoryAdjustmentRequest,
    InventoryPage,
    InventoryResponse,
)
from backend.services.inventory import adjust_inventory, get_inventory, list_inventory

router = APIRouter(prefix="/api/v1/admin/inventory", tags=["admin-inventory"])


@router.get("", response_model=InventoryPage)
async def inventory(
    session: SessionDep,
    _: AdminOrSuperAdmin,
    search: Annotated[str | None, Query()] = None,
    category_id: Annotated[UUID | None, Query()] = None,
    brand_id: Annotated[UUID | None, Query()] = None,
    low_stock: Annotated[bool, Query()] = False,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
) -> InventoryPage:
    return await list_inventory(
        session, search, category_id, brand_id, low_stock, page, page_size
    )


@router.get("/low-stock", response_model=InventoryPage)
async def low_stock(
    session: SessionDep,
    _: AdminOrSuperAdmin,
    search: Annotated[str | None, Query()] = None,
    category_id: Annotated[UUID | None, Query()] = None,
    brand_id: Annotated[UUID | None, Query()] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
) -> InventoryPage:
    return await list_inventory(
        session, search, category_id, brand_id, True, page, page_size
    )


@router.get("/{product_id}", response_model=InventoryResponse)
async def inventory_detail(
    product_id: UUID, session: SessionDep, _: AdminOrSuperAdmin
) -> InventoryResponse:
    return await get_inventory(session, product_id)


@router.patch("/{product_id}/adjust", response_model=InventoryResponse)
async def inventory_adjust(
    product_id: UUID,
    request: InventoryAdjustmentRequest,
    session: SessionDep,
    current_admin: AdminOrSuperAdmin,
) -> InventoryResponse:
    return await adjust_inventory(session, product_id, request, current_admin.id)
