from uuid import UUID

from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.categories import Category
from backend.models.products import Product


class CategoryRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list(self) -> list[Category]:
        result = await self.session.scalars(select(Category).order_by(Category.name))
        return list(result.all())

    async def get_by_id(self, category_id: UUID) -> Category | None:
        return await self.session.get(Category, category_id)

    async def get_by_name(self, name: str) -> Category | None:
        result = await self.session.scalars(
            select(Category).where(Category.name.ilike(name))
        )
        return result.one_or_none()

    async def has_products(self, category_id: UUID) -> bool:
        result = await self.session.scalars(
            select(Product.id).where(Product.category_id == category_id).limit(1)
        )
        return result.first() is not None

    async def save(self, category: Category) -> Category:
        self.session.add(category)
        await self.session.commit()
        await self.session.refresh(category)
        return category

    async def delete(self, category: Category) -> None:
        await self.session.delete(category)
        await self.session.commit()
