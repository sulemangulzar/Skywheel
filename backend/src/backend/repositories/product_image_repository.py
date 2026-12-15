from uuid import UUID

from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.product_images import ProductImage


class ProductImageRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def next_display_order(self, product_id: UUID) -> int:
        images = await self.list_for_product(product_id)
        return len(images)

    async def list_for_product(self, product_id: UUID) -> list[ProductImage]:
        result = await self.session.exec(
            select(ProductImage)
            .where(ProductImage.product_id == product_id)
            .order_by(ProductImage.display_order, ProductImage.id)
        )
        return list(result.all())

    async def get_for_product(self, product_id: UUID, image_id: UUID) -> ProductImage | None:
        result = await self.session.exec(
            select(ProductImage).where(
                ProductImage.product_id == product_id,
                ProductImage.id == image_id,
            )
        )
        return result.one_or_none()

    async def create(self, image: ProductImage) -> ProductImage:
        self.session.add(image)
        await self.session.commit()
        await self.session.refresh(image)
        return image

    async def save_all(self, images: list[ProductImage]) -> list[ProductImage]:
        self.session.add_all(images)
        await self.session.commit()
        for image in images:
            await self.session.refresh(image)
        return images

    async def delete(self, image: ProductImage) -> None:
        await self.session.delete(image)
        await self.session.commit()