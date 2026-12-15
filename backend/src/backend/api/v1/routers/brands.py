from uuid import UUID

from fastapi import APIRouter, status

from backend.dependencies import AdminOrSuperAdmin, SessionDep
from backend.schemas.brand import BrandCreateRequest, BrandResponse, BrandUpdateRequest
from backend.services.brand import create_brand, delete_brand, get_brand, list_brands, update_brand

router = APIRouter(prefix="/api/v1/admin/brands", tags=["admin-brands"])
public_router = APIRouter(prefix="/api/v1/brands", tags=["brands"])


@public_router.get("", response_model=list[BrandResponse])
async def list_public_brands(session: SessionDep):
    return await list_brands(session)


@router.post("", response_model=BrandResponse, status_code=status.HTTP_201_CREATED)
async def create_admin_brand(request: BrandCreateRequest, session: SessionDep, _: AdminOrSuperAdmin):
    return await create_brand(session, request)


@router.get("", response_model=list[BrandResponse])
async def list_admin_brands(session: SessionDep, _: AdminOrSuperAdmin):
    return await list_brands(session)


@router.get("/{brand_id}", response_model=BrandResponse)
async def get_admin_brand(brand_id: UUID, session: SessionDep, _: AdminOrSuperAdmin):
    return await get_brand(session, brand_id)


@router.patch("/{brand_id}", response_model=BrandResponse)
async def update_admin_brand(brand_id: UUID, request: BrandUpdateRequest, session: SessionDep, _: AdminOrSuperAdmin):
    return await update_brand(session, brand_id, request)


@router.delete("/{brand_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_admin_brand(brand_id: UUID, session: SessionDep, _: AdminOrSuperAdmin) -> None:
    await delete_brand(session, brand_id)