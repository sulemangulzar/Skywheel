from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class TyreSpecificationRequest(BaseModel):
    width: int | None = Field(default=None, ge=0)
    profile: int | None = Field(default=None, ge=0)
    rim_size: int | None = Field(default=None, ge=0)
    load_index: str | None = Field(default=None, max_length=10)
    speed_rating: str | None = Field(default=None, max_length=10)


class TyreSpecificationResponse(TyreSpecificationRequest):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    product_id: UUID
    created_at: datetime
    updated_at: datetime