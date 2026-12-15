from decimal import Decimal

from sqlalchemy import func
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.models.orders import Order, OrderStatus
from backend.models.products import Product
from backend.schemas.dashboard import AdminDashboardSummary


async def get_dashboard_summary(session: AsyncSession) -> AdminDashboardSummary:
    total_orders = await session.scalar(
            select(func.count()).select_from(Order)
        ) or 0
    pending_orders = await session.scalar(
        select(func.count()).select_from(Order).where(Order.status == OrderStatus.PENDING)
    ) or 0
    active_products = await session.scalar(
        select(func.count()).select_from(Product).where(Product.is_active == True)
    ) or 0
    low_stock_products = await session.scalar(
        select(func.count()).select_from(Product).where(
            Product.is_active == True, Product.quantity <= Product.alert_quantity
        )
    ) or 0
    total_revenue = await session.scalar(
        select(func.coalesce(func.sum(Order.total_amount), 0)).where(
            Order.status != OrderStatus.CANCELLED
        )
    ) or Decimal(0)
    return AdminDashboardSummary(
        total_orders=total_orders,
        pending_orders=pending_orders,
        active_products=active_products,
        low_stock_products=low_stock_products,
        total_revenue=total_revenue,
    )
