from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, Field


class InventoryAdjustmentRequest(BaseModel):
    adjustment_type: str = Field(pattern="^(ADD|REMOVE|SET)$")
    quantity: Decimal = Field(ge=0)
    reason: str | None = Field(default=None, max_length=500)


class InventoryResponse(BaseModel):
    id: UUID
    name: str
    code: str
    category_id: UUID
    category: str
    brand: str | None
    quantity: Decimal
    alert_quantity: int
    stock_status: str


class InventoryPage(BaseModel):
    items: list[InventoryResponse]
    total: int
    page: int
    page_size: int
    total_pages: int