from fastapi import APIRouter

from backend.dependencies import CurrentAdmin, SessionDep
from backend.schemas.dashboard import AdminDashboardSummary
from backend.services.dashboard import get_dashboard_summary

router = APIRouter(prefix="/api/v1/admin/dashboard", tags=["admin-dashboard"])


@router.get("/summary", response_model=AdminDashboardSummary)
async def dashboard_summary(
    session: SessionDep, _: CurrentAdmin
) -> AdminDashboardSummary:
    return await get_dashboard_summary(session)
