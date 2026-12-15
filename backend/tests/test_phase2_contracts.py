from decimal import Decimal
from types import SimpleNamespace
from uuid import uuid4

import pytest
from pydantic import ValidationError
from sqlmodel import SQLModel

from backend.main import app
from backend.schemas.order import CheckoutRequest
from backend.schemas.product import PublicProductResponse, TyrePublicOut


def test_public_product_schema_exposes_only_approved_fields() -> None:
    assert set(PublicProductResponse.model_fields) == {
        "id",
        "name",
        "description",
        "sell_price",
        "in_stock",
        "category_id",
        "category",
        "brand",
        "tyre_specification",
        "images",
    }
    assert set(TyrePublicOut.model_fields) == {
        "width",
        "profile",
        "rim_size",
        "load_index",
        "speed_rating",
    }


def test_product_response_includes_category_id_and_name_from_relation() -> None:
    response = PublicProductResponse.model_validate(
        SimpleNamespace(
            id=uuid4(),
            name="Touring Tyre",
            description=None,
            sell_price=Decimal("120.00"),
            in_stock=True,
            category_id=uuid4(),
            category_record=SimpleNamespace(name="Tyres"),
            brand=SimpleNamespace(name="Sample Brand"),
            tyre_specification=None,
            images=[],
        )
    )

    assert response.category == "Tyres"
    assert response.category_id
    assert response.brand == "Sample Brand"


def test_phase2_routes_are_registered_with_expected_security() -> None:
    paths = app.openapi()["paths"]

    assert "/api/v1/categories" in paths
    assert "/api/v1/products" in paths
    assert "/api/v1/products/search" in paths
    assert "/api/v1/products/{product_id}" in paths
    assert "/api/v1/admin/products" in paths
    assert "/api/v1/admin/products/search" in paths
    assert "/api/v1/cart" not in paths
    assert CheckoutRequest.model_fields["items"].is_required()
    assert "audit_logs" not in SQLModel.metadata.tables
    assert not any("audit" in path.lower() for path in paths)
    with pytest.raises(ValidationError):
        CheckoutRequest(
            customer_name="Customer",
            customer_phone="123456789",
            delivery_address="Test address",
            items=[],
        )

    public_listing = paths["/api/v1/products"]["get"]
    public_search = paths["/api/v1/products/search"]["get"]
    assert "security" not in public_listing
    assert "security" not in public_search

    admin_listing = paths["/api/v1/admin/products"]["get"]
    admin_search = paths["/api/v1/admin/products/search"]["get"]
    assert admin_listing["security"]
    assert admin_search["security"]


def test_public_search_does_not_define_product_code_parameter() -> None:
    paths = app.openapi()["paths"]

    for path in ("/api/v1/products", "/api/v1/products/search"):
        parameters = paths[path]["get"].get("parameters", [])
        assert "code" not in {parameter["name"] for parameter in parameters}


def test_public_product_search_only_exposes_public_filters() -> None:
    parameters = app.openapi()["paths"]["/api/v1/products"]["get"]["parameters"]
    names = {parameter["name"] for parameter in parameters}
    assert {"category", "brand", "width", "profile", "rim", "search", "page"}.issubset(names)
    assert "supplier_id" not in names