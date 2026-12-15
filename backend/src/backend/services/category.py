from datetime import UTC, datetime
from uuid import UUID

from fastapi import HTTPException, status
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.categories import Category
from backend.repositories.category_repository import CategoryRepository
from backend.schemas.category import CategoryCreateRequest, CategoryResponse, CategoryUpdateRequest


def _duplicate() -> HTTPException:
    return HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Category name already exists")


async def list_categories(session: AsyncSession) -> list[Category]:
    return await CategoryRepository(session).list()


async def create_category(session: AsyncSession, request: CategoryCreateRequest) -> CategoryResponse:
    repository = CategoryRepository(session)
    if await repository.get_by_name(request.name):
        raise _duplicate()
    return CategoryResponse.model_validate(await repository.save(Category(name=request.name)))


async def update_category(
    session: AsyncSession, category_id: UUID, request: CategoryUpdateRequest
) -> CategoryResponse:
    repository = CategoryRepository(session)
    category = await repository.get_by_id(category_id)
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    existing = await repository.get_by_name(request.name)
    if existing is not None and existing.id != category_id:
        raise _duplicate()
    category.name = request.name
    category.updated_at = datetime.now(UTC)
    return CategoryResponse.model_validate(await repository.save(category))


async def delete_category(session: AsyncSession, category_id: UUID) -> None:
    repository = CategoryRepository(session)
    category = await repository.get_by_id(category_id)
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    if await repository.has_products(category_id):
        raise HTTPException(status_code=409, detail="Category has referenced products")
    await repository.delete(category)
