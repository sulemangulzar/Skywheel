from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import AliasPath, BaseModel, ConfigDict, Field


class ProductImageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    product_id: UUID
    image_url: str
    display_order: int


class TyrePublicOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    width: int | None = None
    profile: int | None = None
    rim_size: int | None = None
    load_index: str | None = None
    speed_rating: str | None = None


class PublicProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    description: str | None
    sell_price: Decimal
    in_stock: bool
    category_id: UUID
    category: str = Field(validation_alias=AliasPath("category_record", "name"))
    brand: str | None = Field(default=None, validation_alias=AliasPath("brand", "name"))
    tyre_specification: TyrePublicOut | None = None
    images: list[ProductImageResponse] = Field(default_factory=list)


class ProductImageReorderRequest(BaseModel):
    image_ids: list[UUID]


class PublicProductPage(BaseModel):
    items: list[PublicProductResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
    next_cursor: UUID | None = None


class ProductCreateRequest(BaseModel):
    code: str = Field(min_length=1, max_length=100)
    name: str = Field(min_length=1, max_length=200)
    description: str | None = None
    cost_price: Decimal = Field(ge=0)
    market_price: Decimal | None = Field(default=None, ge=0)
    sell_price: Decimal = Field(ge=0)
    quantity: Decimal = Field(default=Decimal("0"), ge=0)
    alert_quantity: int = Field(default=5, ge=0)
    brand_id: UUID | None = None
    category_id: UUID
    supplier_id: UUID | None = None
    is_active: bool = True


class ProductUpdateRequest(BaseModel):
    code: str | None = Field(default=None, min_length=1, max_length=100)
    name: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    cost_price: Decimal | None = Field(default=None, ge=0)
    market_price: Decimal | None = Field(default=None, ge=0)
    sell_price: Decimal | None = Field(default=None, ge=0)
    alert_quantity: int | None = Field(default=None, ge=0)
    brand_id: UUID | None = None
    category_id: UUID | None = None
    supplier_id: UUID | None = None


class ProductStatusRequest(BaseModel):
    is_active: bool


class ProductAdminResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    code: str
    name: str
    description: str | None
    cost_price: Decimal
    market_price: Decimal | None
    sell_price: Decimal
    quantity: Decimal
    alert_quantity: int
    brand_id: UUID | None
    category_id: UUID
    supplier_id: UUID | None
    category: str = Field(validation_alias=AliasPath("category_record", "name"))
    is_active: bool
    created_at: datetime
    updated_at: datetime
    images: list[ProductImageResponse] = Field(default_factory=list)


class ProductAdminQuery(BaseModel):
    search: str | None = None
    category_id: UUID | None = None
    brand_id: UUID | None = None
    supplier_id: UUID | None = None
    is_active: bool | None = None
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)


class ProductAdminPage(BaseModel):
    items: list[ProductAdminResponse]
    total: int
    page: int
    page_size: int
    total_pages: int