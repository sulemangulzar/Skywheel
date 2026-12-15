from uuid import UUID

from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.tyre_specifications import TyreSpecification


class TyreSpecificationRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_by_product_id(self, product_id: UUID) -> TyreSpecification | None:
        result = await self.session.exec(
            select(TyreSpecification).where(TyreSpecification.product_id == product_id)
        )
        return result.one_or_none()

    async def create(self, specification: TyreSpecification) -> TyreSpecification:
        self.session.add(specification)
        await self.session.commit()
        await self.session.refresh(specification)
        return specification

    async def save(self, specification: TyreSpecification) -> TyreSpecification:
        self.session.add(specification)
        await self.session.commit()
        await self.session.refresh(specification)
        return specification

    async def delete(self, specification: TyreSpecification) -> None:
        await self.session.delete(specification)
        await self.session.commit()