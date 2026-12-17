from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from backend.models.orders import OrderStatus


class CheckoutItemRequest(BaseModel):
    product_id: UUID
    qty: int = Field(ge=1, le=20)


class CheckoutRequest(BaseModel):
    customer_name: str = Field(min_length=1, max_length=150)
    customer_phone: str = Field(min_length=1, max_length=30)
    customer_email: str | None = Field(default=None, max_length=320)
    delivery_address: str = Field(min_length=1)
    items: list[CheckoutItemRequest] = Field(min_length=1, max_length=100)


class AdminOrderCreateRequest(CheckoutRequest):
    pass


class AdminOrderItemUpdate(BaseModel):
    id: UUID
    quantity: int = Field(ge=1)


class AdminOrderUpdateRequest(BaseModel):
    customer_name: str | None = Field(default=None, min_length=1, max_length=150)
    customer_phone: str | None = Field(default=None, min_length=1, max_length=30)
    customer_email: str | None = Field(default=None, max_length=320)
    delivery_address: str | None = Field(default=None, min_length=1)
    items: list[AdminOrderItemUpdate] | None = None


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    product_id: UUID
    product_name: str
    quantity: int
    unit_price: Decimal
    subtotal: Decimal


class OrderTransitionRequest(BaseModel):
    status: OrderStatus
    reason: str | None = Field(default=None, max_length=500)


class OrderStatusHistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    status: str
    created_at: datetime
    reason: str | None = None


class OrderResponse(BaseModel):
    id: UUID
    order_number: str
    customer_name: str
    customer_phone: str
    customer_email: str | None
    delivery_address: str
    status: str
    items: list[OrderItemResponse]
    total_amount: Decimal
    created_at: datetime
    whatsapp_url: str | None = None
    message: str | None = None


class AdminOrderResponse(OrderResponse):
    updated_at: datetime
    status_history: list[OrderStatusHistoryResponse] = Field(default_factory=list)


class AdminOrderPage(BaseModel):
    items: list[AdminOrderResponse]
    total: int
    page: int
    page_size: int
    total_pages: int