from uuid import UUID

from fastapi import APIRouter, status

from backend.dependencies import AdminOrSuperAdmin, SessionDep
from backend.schemas.category import (
    CategoryCreateRequest,
    CategoryResponse,
    CategoryUpdateRequest,
)
from backend.services.category import (
    create_category,
    delete_category,
    list_categories,
    update_category,
)

router = APIRouter(prefix="/api/v1/categories", tags=["categories"])
admin_router = APIRouter(prefix="/api/v1/admin/categories", tags=["admin-categories"])


@router.get("", response_model=list[CategoryResponse])
async def get_categories(session: SessionDep) -> list[CategoryResponse]:
    categories = await list_categories(session)
    return [CategoryResponse.model_validate(category) for category in categories]


@admin_router.post("", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
async def create_admin_category(
    request: CategoryCreateRequest, session: SessionDep, _: AdminOrSuperAdmin
) -> CategoryResponse:
    return await create_category(session, request)


@admin_router.patch("/{category_id}", response_model=CategoryResponse)
async def update_admin_category(
    category_id: UUID,
    request: CategoryUpdateRequest,
    session: SessionDep,
    _: AdminOrSuperAdmin,
) -> CategoryResponse:
    return await update_category(session, category_id, request)


@admin_router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_admin_category(
    category_id: UUID, session: SessionDep, _: AdminOrSuperAdmin
) -> None:
    await delete_category(session, category_id)
