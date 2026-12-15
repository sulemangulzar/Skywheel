from uuid import UUID

from fastapi import APIRouter, status

from backend.dependencies import AdminOrSuperAdmin, SessionDep
from backend.schemas.tyre_specification import TyreSpecificationRequest, TyreSpecificationResponse
from backend.services.tyre_specification import (
    create_specification,
    delete_specification,
    get_specification,
    update_specification,
)

router = APIRouter(prefix="/api/v1/admin/products", tags=["admin-tyre-specifications"])
public_router = APIRouter(prefix="/api/v1/products", tags=["tyre-specifications"])


@public_router.get("/{product_id}/tyre-specifications", response_model=TyreSpecificationResponse)
async def get_public_tyre_specification(product_id: UUID, session: SessionDep):
    return await get_specification(session, product_id)


@router.post("/{product_id}/tyre-specifications", response_model=TyreSpecificationResponse, status_code=status.HTTP_201_CREATED)
async def create_admin_tyre_specification(product_id: UUID, request: TyreSpecificationRequest, session: SessionDep, _: AdminOrSuperAdmin):
    return await create_specification(session, product_id, request)


@router.get("/{product_id}/tyre-specifications", response_model=TyreSpecificationResponse)
async def get_admin_tyre_specification(product_id: UUID, session: SessionDep, _: AdminOrSuperAdmin):
    return await get_specification(session, product_id)


@router.patch("/{product_id}/tyre-specifications", response_model=TyreSpecificationResponse)
async def update_admin_tyre_specification(product_id: UUID, request: TyreSpecificationRequest, session: SessionDep, _: AdminOrSuperAdmin):
    return await update_specification(session, product_id, request)


@router.delete("/{product_id}/tyre-specifications", status_code=status.HTTP_204_NO_CONTENT)
async def delete_admin_tyre_specification(product_id: UUID, session: SessionDep, _: AdminOrSuperAdmin) -> None:
    await delete_specification(session, product_id)
