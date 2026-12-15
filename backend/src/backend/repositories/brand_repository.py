from uuid import UUID

from sqlalchemy import func
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.brands import Brand
from backend.models.products import Product


class BrandRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_all(self) -> list[Brand]:
        result = await self.session.exec(select(Brand).order_by(Brand.id))
        return list(result.all())

    async def get_by_id(self, brand_id: UUID) -> Brand | None:
        return await self.session.get(Brand, brand_id)

    async def get_by_name(self, name: str) -> Brand | None:
        result = await self.session.exec(select(Brand).where(func.lower(Brand.name) == name.lower()))
        return result.one_or_none()

    async def create(self, brand: Brand) -> Brand:
        self.session.add(brand)
        await self.session.commit()
        await self.session.refresh(brand)
        return brand

    async def save(self, brand: Brand) -> Brand:
        self.session.add(brand)
        await self.session.commit()
        await self.session.refresh(brand)
        return brand

    async def has_products(self, brand_id: UUID) -> bool:
        result = await self.session.exec(select(Product.id).where(Product.brand_id == brand_id).limit(1))
        return result.one_or_none() is not None

    async def delete(self, brand: Brand) -> None:
        await self.session.delete(brand)
        await self.session.commit()