from fastapi import APIRouter

from backend.dependencies import CurrentAdmin, SessionDep
from backend.schemas.auth import AdminManagementResponse
from backend.services.auth import list_admins

router = APIRouter(prefix="/api/v1/admin/admins", tags=["admin-admins"])


@router.get("", response_model=list[AdminManagementResponse])
async def get_admins(
    session: SessionDep, _: CurrentAdmin
) -> list[AdminManagementResponse]:
    admins = await list_admins(session)
    return [AdminManagementResponse.model_validate(admin) for admin in admins]
