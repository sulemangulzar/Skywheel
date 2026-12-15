from uuid import UUID

from fastapi import APIRouter, status

from backend.dependencies import AdminOrSuperAdmin, SessionDep
from backend.schemas.supplier import SupplierCreateRequest, SupplierResponse, SupplierUpdateRequest
from backend.services.supplier import create_supplier, delete_supplier, get_supplier, list_suppliers, update_supplier

router = APIRouter(prefix="/api/v1/admin/suppliers", tags=["admin-suppliers"])


@router.post("", response_model=SupplierResponse, status_code=status.HTTP_201_CREATED)
async def create_admin_supplier(request: SupplierCreateRequest, session: SessionDep, _: AdminOrSuperAdmin):
    return await create_supplier(session, request)


@router.get("", response_model=list[SupplierResponse])
async def list_admin_suppliers(session: SessionDep, _: AdminOrSuperAdmin):
    return await list_suppliers(session)


@router.get("/{supplier_id}", response_model=SupplierResponse)
async def get_admin_supplier(supplier_id: UUID, session: SessionDep, _: AdminOrSuperAdmin):
    return await get_supplier(session, supplier_id)


@router.patch("/{supplier_id}", response_model=SupplierResponse)
async def update_admin_supplier(
    supplier_id: UUID, request: SupplierUpdateRequest, session: SessionDep, _: AdminOrSuperAdmin
):
    return await update_supplier(session, supplier_id, request)


@router.delete("/{supplier_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_admin_supplier(supplier_id: UUID, session: SessionDep, _: AdminOrSuperAdmin) -> None:
    await delete_supplier(session, supplier_id)