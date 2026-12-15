from uuid import UUID

from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.suppliers import Supplier


class SupplierRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_all(self) -> list[Supplier]:
        result = await self.session.exec(select(Supplier).order_by(Supplier.id))
        return list(result.all())

    async def get_by_id(self, supplier_id: UUID) -> Supplier | None:
        return await self.session.get(Supplier, supplier_id)

    async def create(self, supplier: Supplier) -> Supplier:
        self.session.add(supplier)
        await self.session.commit()
        await self.session.refresh(supplier)
        return supplier

    async def save(self, supplier: Supplier) -> Supplier:
        self.session.add(supplier)
        await self.session.commit()
        await self.session.refresh(supplier)
        return supplier

    async def delete(self, supplier: Supplier) -> None:
        await self.session.delete(supplier)
        await self.session.commit()