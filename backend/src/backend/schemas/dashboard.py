from decimal import Decimal

from pydantic import BaseModel


class AdminDashboardSummary(BaseModel):
    total_orders: int
    pending_orders: int
    active_products: int
    low_stock_products: int
    total_revenue: Decimal
