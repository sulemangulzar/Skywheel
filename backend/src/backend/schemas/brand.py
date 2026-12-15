from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class BrandCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=150)


class BrandUpdateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=150)


class BrandResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    created_at: datetime
    updated_at: datetime