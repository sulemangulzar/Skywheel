from uuid import UUID

from fastapi import APIRouter, Header, Query, Request, status

from backend.core.rate_limit import limiter
from backend.dependencies import AdminOrSuperAdmin, SessionDep
from backend.models.orders import OrderStatus
from backend.schemas.order import (
    AdminOrderCreateRequest,
    AdminOrderPage,
    AdminOrderResponse,
    AdminOrderUpdateRequest,
    CheckoutRequest,
    OrderTransitionRequest,
    OrderResponse,
)
from backend.services.order import (
    checkout,
    create_manual_order,
    delete_order,
    get_order,
    list_orders,
    transition,
    update_order,
)

public_router = APIRouter(prefix="/api/v1", tags=["checkout"])
admin_router = APIRouter(prefix="/api/v1/admin/orders", tags=["admin-orders"])


@public_router.post("/checkout", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
async def create_checkout(
    request: Request,
    payload: CheckoutRequest,
    session: SessionDep,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key", max_length=100),
):
    return await checkout(session, payload, idempotency_key)


@admin_router.post("", response_model=AdminOrderResponse, status_code=status.HTTP_201_CREATED)
async def create_admin_order(
    payload: AdminOrderCreateRequest,
    session: SessionDep,
    _: AdminOrSuperAdmin,
):
    return await create_manual_order(session, payload)


@admin_router.get("", response_model=AdminOrderPage)
async def list_admin_orders(
    session: SessionDep,
    _: AdminOrSuperAdmin,
    status_filter: OrderStatus | None = Query(default=None, alias="status"),
    search: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    return await list_orders(
        session,
        status_filter.value if status_filter is not None else None,
        search,
        page,
        page_size,
    )


@admin_router.get("/{order_id}", response_model=AdminOrderResponse)
async def get_admin_order(order_id: UUID, session: SessionDep, _: AdminOrSuperAdmin):
    return await get_order(session, order_id)


@admin_router.patch("/{order_id}", response_model=AdminOrderResponse)
async def update_admin_order(
    order_id: UUID,
    request: AdminOrderUpdateRequest,
    session: SessionDep,
    _: AdminOrSuperAdmin,
):
    return await update_order(session, order_id, request)


@admin_router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_admin_order(order_id: UUID, session: SessionDep, current_admin: AdminOrSuperAdmin) -> None:
    await delete_order(session, order_id, current_admin.id)


@admin_router.patch("/{order_id}/status", response_model=AdminOrderResponse)
async def update_order_status(
    order_id: UUID,
    request: OrderTransitionRequest,
    session: SessionDep,
    current_admin: AdminOrSuperAdmin,
):
    return await transition(
        session,
        order_id,
        request.status.value,
        current_admin.id,
        request.reason,
    )


@admin_router.patch("/{order_id}/approve", response_model=AdminOrderResponse)
async def approve_order(order_id: UUID, session: SessionDep, current_admin: AdminOrSuperAdmin):
    return await transition(session, order_id, "APPROVED", current_admin.id)
