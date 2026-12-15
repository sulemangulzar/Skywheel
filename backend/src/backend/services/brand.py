from datetime import UTC, datetime
from uuid import UUID

from fastapi import HTTPException, status
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.brands import Brand
from backend.repositories.brand_repository import BrandRepository
from backend.schemas.brand import BrandCreateRequest, BrandResponse, BrandUpdateRequest


def _duplicate() -> HTTPException:
    return HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Brand name already exists")


async def list_brands(session: AsyncSession) -> list[BrandResponse]:
    return [BrandResponse.model_validate(item) for item in await BrandRepository(session).get_all()]


async def get_brand(session: AsyncSession, brand_id: UUID) -> BrandResponse:
    brand = await BrandRepository(session).get_by_id(brand_id)
    if brand is None:
        raise HTTPException(status_code=404, detail="Brand not found")
    return BrandResponse.model_validate(brand)


async def create_brand(session: AsyncSession, request: BrandCreateRequest) -> BrandResponse:
    repository = BrandRepository(session)
    if await repository.get_by_name(request.name):
        raise _duplicate()
    return BrandResponse.model_validate(await repository.create(Brand(name=request.name)))


async def update_brand(session: AsyncSession, brand_id: UUID, request: BrandUpdateRequest) -> BrandResponse:
    repository = BrandRepository(session)
    brand = await repository.get_by_id(brand_id)
    if brand is None:
        raise HTTPException(status_code=404, detail="Brand not found")
    existing = await repository.get_by_name(request.name)
    if existing is not None and existing.id != brand_id:
        raise _duplicate()
    brand.name = request.name
    brand.updated_at = datetime.now(UTC)
    return BrandResponse.model_validate(await repository.save(brand))


async def delete_brand(session: AsyncSession, brand_id: UUID) -> None:
    repository = BrandRepository(session)
    brand = await repository.get_by_id(brand_id)
    if brand is None:
        raise HTTPException(status_code=404, detail="Brand not found")
    if await repository.has_products(brand_id):
        raise HTTPException(status_code=409, detail="Brand has referenced products")
    await repository.delete(brand)
