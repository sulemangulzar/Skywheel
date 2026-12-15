from datetime import UTC, datetime
from uuid import UUID

from fastapi import HTTPException, status
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.suppliers import Supplier
from backend.repositories.supplier_repository import SupplierRepository
from backend.schemas.supplier import SupplierCreateRequest, SupplierResponse, SupplierUpdateRequest


async def list_suppliers(session: AsyncSession) -> list[SupplierResponse]:
    suppliers = await SupplierRepository(session).get_all()
    return [SupplierResponse.model_validate(item) for item in suppliers]


async def get_supplier(session: AsyncSession, supplier_id: UUID) -> SupplierResponse:
    supplier = await SupplierRepository(session).get_by_id(supplier_id)
    if supplier is None:
        raise HTTPException(status_code=404, detail="Supplier not found")
    return SupplierResponse.model_validate(supplier)


async def create_supplier(session: AsyncSession, request: SupplierCreateRequest) -> SupplierResponse:
    supplier = Supplier(**request.model_dump())
    return SupplierResponse.model_validate(await SupplierRepository(session).create(supplier))


async def update_supplier(
    session: AsyncSession, supplier_id: UUID, request: SupplierUpdateRequest
) -> SupplierResponse:
    repository = SupplierRepository(session)
    supplier = await repository.get_by_id(supplier_id)
    if supplier is None:
        raise HTTPException(status_code=404, detail="Supplier not found")
    for field, value in request.model_dump(exclude_unset=True).items():
        setattr(supplier, field, value)
    supplier.updated_at = datetime.now(UTC)
    return SupplierResponse.model_validate(await repository.save(supplier))


async def delete_supplier(session: AsyncSession, supplier_id: UUID) -> None:
    repository = SupplierRepository(session)
    supplier = await repository.get_by_id(supplier_id)
    if supplier is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Supplier not found")
    await repository.delete(supplier)
