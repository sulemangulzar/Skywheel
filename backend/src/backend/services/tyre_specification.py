from datetime import UTC, datetime
from uuid import UUID

from fastapi import HTTPException, status
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.products import Product
from backend.models.tyre_specifications import TyreSpecification
from backend.repositories.product_repository import ProductRepository
from backend.repositories.tyre_specification_repository import (
    TyreSpecificationRepository,
)
from backend.schemas.tyre_specification import (
    TyreSpecificationRequest,
    TyreSpecificationResponse,
)


async def _tyre_product(session: AsyncSession, product_id: UUID) -> Product:
    product = await ProductRepository(session).get_by_id(product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    if product.category_record.name != "Tyres":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Product is not a tyre")
    return product


async def create_specification(
    session: AsyncSession, product_id: UUID, request: TyreSpecificationRequest
) -> TyreSpecificationResponse:
    await _tyre_product(session, product_id)
    repository = TyreSpecificationRepository(session)
    if await repository.get_by_product_id(product_id):
        raise HTTPException(status_code=409, detail="Tyre specifications already exist")
    specification = TyreSpecification(product_id=product_id, **request.model_dump())
    return TyreSpecificationResponse.model_validate(await repository.create(specification))


async def get_specification(session: AsyncSession, product_id: UUID) -> TyreSpecificationResponse:
    await ProductRepository(session).get_by_id(product_id)
    specification = await TyreSpecificationRepository(session).get_by_product_id(product_id)
    if specification is None:
        raise HTTPException(status_code=404, detail="Tyre specifications not found")
    return TyreSpecificationResponse.model_validate(specification)


async def update_specification(
    session: AsyncSession, product_id: UUID, request: TyreSpecificationRequest
) -> TyreSpecificationResponse:
    await _tyre_product(session, product_id)
    repository = TyreSpecificationRepository(session)
    specification = await repository.get_by_product_id(product_id)
    if specification is None:
        raise HTTPException(status_code=404, detail="Tyre specifications not found")
    for field, value in request.model_dump(exclude_unset=True).items():
        setattr(specification, field, value)
    specification.updated_at = datetime.now(UTC)
    return TyreSpecificationResponse.model_validate(await repository.save(specification))


async def delete_specification(session: AsyncSession, product_id: UUID) -> None:
    product = await ProductRepository(session).get_by_id(product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    repository = TyreSpecificationRepository(session)
    specification = await repository.get_by_product_id(product_id)
    if specification is None:
        raise HTTPException(status_code=404, detail="Tyre specifications not found")
    await repository.delete(specification)
