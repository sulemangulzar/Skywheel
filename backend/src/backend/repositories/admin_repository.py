from uuid import UUID

from sqlalchemy import delete, func
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.core.security import hash_refresh_token
from backend.models.admin_sessions import AdminSession
from backend.models.admins import Admin, AdminRole


class AdminRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_by_email(self, email: str) -> Admin | None:
        result = await self.session.scalars(select(Admin).where(Admin.email == email))
        return result.one_or_none()

    async def get_by_id(self, admin_id: UUID) -> Admin | None:
        result = await self.session.scalars(select(Admin).where(Admin.id == admin_id))
        return result.one_or_none()

    async def get_all(self) -> list[Admin]:
        result = await self.session.scalars(select(Admin).order_by(Admin.id))
        return list(result.all())

    async def create(self, admin: Admin) -> Admin:
        self.session.add(admin)
        await self.session.commit()
        await self.session.refresh(admin)
        return admin

    async def count_active_super_admins(self) -> int:
        result = await self.session.scalar(
            select(func.count(Admin.id)).where(
                Admin.role == AdminRole.SUPER_ADMIN,
                Admin.is_active.is_(True),
            )
        )
        return result or 0

    async def revoke_sessions(self, admin_id: UUID) -> None:
        await self.session.execute(
            delete(AdminSession).where(AdminSession.admin_id == admin_id)
        )
        await self.session.commit()

    async def revoke_session_by_token(self, refresh_token: str) -> bool:
        result = await self.session.scalars(
            select(AdminSession).where(
                AdminSession.refresh_token == hash_refresh_token(refresh_token)
            )
        )
        admin_session = result.one_or_none()

        if admin_session is None:
            return False

        await self.session.delete(admin_session)
        await self.session.commit()
        return True

    async def get_session_by_token(self, refresh_token: str) -> AdminSession | None:
        result = await self.session.scalars(
            select(AdminSession)
            .where(AdminSession.refresh_token == hash_refresh_token(refresh_token))
            .with_for_update()
        )
        return result.one_or_none()
