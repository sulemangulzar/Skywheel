from uuid import UUID

from sqlalchemy import func
from sqlalchemy.orm import joinedload, noload, selectinload
from sqlmodel import or_, select
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.brands import Brand
from backend.models.categories import Category
from backend.models.products import Product
from backend.models.suppliers import Supplier
from backend.models.tyre_specifications import TyreSpecification


class ProductRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_active_products(self) -> list[Product]:
        result = await self.session.scalars(
            select(Product)
            .options(
                selectinload(Product.images),
                joinedload(Product.category_record),
                joinedload(Product.brand),
                joinedload(Product.tyre_specification),
            )
            .where(Product.is_active.is_(True))
            .order_by(Product.id)
        )
        return list(result.all())

    async def get_products(self) -> list[Product]:
        result = await self.session.scalars(
            select(Product)
            .options(selectinload(Product.category_record))
            .order_by(Product.id)
        )
        return list(result.all())

    async def search_products(
        self,
        search: str | None,
        category_id: UUID | None,
        brand_id: UUID | None,
        supplier_id: UUID | None,
        is_active: bool | None,
        offset: int,
        limit: int,
    ) -> tuple[list[Product], int]:

        statement = select(Product).options(
            noload(Product.images),
            selectinload(Product.category_record),
        )

        count_statement = select(func.count()).select_from(Product)

        filters = []

        if search:
            pattern = f"%{search}%"
            filters.append(
                or_(
                    Product.name.ilike(pattern),
                    Product.code.ilike(pattern),
                )
            )

        if category_id is not None:
            filters.append(Product.category_id == category_id)

        if brand_id is not None:
            filters.append(Product.brand_id == brand_id)

        if supplier_id is not None:
            filters.append(Product.supplier_id == supplier_id)

        if is_active is not None:
            filters.append(Product.is_active == is_active)

        if filters:
            statement = statement.where(*filters)
            count_statement = count_statement.where(*filters)

        result = await self.session.scalars(
            statement.order_by(Product.id).offset(offset).limit(limit)
        )
        total = await self.session.scalar(count_statement) or 0
        return list(result.all()), int(total)

    async def search_active_products(
        self,
        search: str | None,
        category_id: UUID | None,
        brand_id: UUID | None,
        offset: int,
        limit: int,
        category: str | None = None,
        cursor: UUID | None = None,
        brand: str | None = None,
        width: int | None = None,
        profile: int | None = None,
        rim: int | None = None,
    ) -> tuple[list[Product], int]:

        statement = (
            select(Product, func.count().over().label("total_count"))
            .options(
                selectinload(Product.images),
                joinedload(Product.category_record),
                joinedload(Product.brand),
                joinedload(Product.tyre_specification),
            )
            .outerjoin(Brand)
            .outerjoin(Category)
            .outerjoin(TyreSpecification)
            .where(Product.is_active.is_(True))
        )

        filters = []

        if search:
            pattern = f"%{search}%"
            filters.append(
                or_(
                    Product.name.ilike(pattern),
                    Brand.name.ilike(pattern),
                )
            )

        if category_id is not None:
            filters.append(Product.category_id == category_id)

        if category:
            filters.append(Category.name.ilike(category.strip()))

        if brand_id is not None:
            filters.append(Product.brand_id == brand_id)

        if brand:
            filters.append(Brand.name.ilike(brand.strip()))

        if width is not None:
            filters.append(TyreSpecification.width == width)

        if profile is not None:
            filters.append(TyreSpecification.profile == profile)

        if rim is not None:
            filters.append(TyreSpecification.rim_size == rim)

        if cursor is not None:
            filters.append(Product.id > cursor)

        if filters:
            statement = statement.where(*filters)

        query = statement.order_by(Product.id)
        if cursor is None:
            query = query.offset(offset)
        result = await self.session.execute(query.limit(limit))
        rows = result.all()
        items = [row[0] for row in rows]
        total = int(rows[0][1]) if rows else 0

        return items, total

    async def get_by_id(self, product_id: UUID) -> Product | None:
        result = await self.session.scalars(
            select(Product)
            .options(
                selectinload(Product.images),
                joinedload(Product.category_record),
                joinedload(Product.brand),
                joinedload(Product.tyre_specification),
            )
            .where(Product.id == product_id)
        )
        return result.one_or_none()

    async def get_active_by_id(self, product_id: UUID) -> Product | None:
        result = await self.session.scalars(
            select(Product)
            .options(
                selectinload(Product.images),
                joinedload(Product.category_record),
                joinedload(Product.brand),
                joinedload(Product.tyre_specification),
            )
            .where(
                Product.id == product_id,
                Product.is_active.is_(True),
            )
        )
        return result.one_or_none()

    async def get_by_code(self, code: str) -> Product | None:
        result = await self.session.scalars(select(Product).where(Product.code == code))
        return result.one_or_none()

    async def save(self, product: Product) -> Product:
        self.session.add(product)
        await self.session.commit()
        await self.session.refresh(product)
        return product

    async def brand_exists(self, brand_id: UUID) -> bool:
        result = await self.session.scalar(select(Brand.id).where(Brand.id == brand_id))
        return result is not None

    async def supplier_exists(self, supplier_id: UUID) -> bool:
        result = await self.session.scalar(
            select(Supplier.id).where(Supplier.id == supplier_id)
        )
        return result is not None

    async def category_exists(self, category_id: UUID) -> bool:
        result = await self.session.scalar(
            select(Category.id).where(Category.id == category_id)
        )
        return result is not None

    async def create(self, product: Product) -> Product:
        self.session.add(product)
        await self.session.commit()
        await self.session.refresh(product)
        return product
