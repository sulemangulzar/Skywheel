from backend.main import app


def test_phase_two_catalogue_routes_are_registered_and_protected() -> None:
    paths = app.openapi()["paths"]
    expected = {
        "/api/v1/admin/brands": {"post", "get"},
        "/api/v1/admin/brands/{brand_id}": {"get", "patch", "delete"},
        "/api/v1/admin/suppliers": {"post", "get"},
        "/api/v1/admin/suppliers/{supplier_id}": {"get", "patch", "delete"},
        "/api/v1/admin/products/{product_id}/tyre-specifications": {
            "post",
            "get",
            "patch",
            "delete",
        },
    }

    for path, methods in expected.items():
        assert path in paths
        for method in methods:
            assert "security" in paths[path][method]


def test_public_product_schema_does_not_expose_internal_fields() -> None:
    schema = app.openapi()["components"]["schemas"]["PublicProductResponse"]["properties"]
    assert set(schema) == {
        "id", "name", "description", "sell_price", "in_stock", "category_id",
        "category", "brand", "tyre_specification", "images",
    }
    tyre_schema = app.openapi()["components"]["schemas"]["TyrePublicOut"]["properties"]
    assert set(tyre_schema) == {"width", "profile", "rim_size", "load_index", "speed_rating"}
    assert not ({"cost_price", "supplier_id", "profit_margin", "admin_notes"} & set(schema))
    assert set(app.openapi()["components"]["schemas"]["ProductImageResponse"]["properties"]) == {
        "id", "product_id", "image_url", "display_order"
    }


def test_admin_order_management_contract() -> None:
    paths = app.openapi()["paths"]
    assert set(paths["/api/v1/admin/orders"]) == {"get", "post"}
    assert set(paths["/api/v1/admin/orders/{order_id}"]) == {"get", "patch", "delete"}
    assert "security" in paths["/api/v1/admin/orders/{order_id}/approve"]["patch"]
    assert "security" in paths["/api/v1/admin/orders/{order_id}/reject"]["patch"]
    assert "security" in paths["/api/v1/admin/orders"]["get"]
    assert "security" in paths["/api/v1/admin/orders"]["post"]
    assert "security" in paths["/api/v1/admin/orders/{order_id}"]["get"]
    parameters = {parameter["name"] for parameter in paths["/api/v1/admin/orders"]["get"]["parameters"]}
    assert {"status", "search", "page", "page_size"}.issubset(parameters)


def test_admin_order_response_isolated_and_includes_history() -> None:
    schemas = app.openapi()["components"]["schemas"]
    assert set(schemas["OrderStatusHistoryResponse"]["properties"]) == {"status", "created_at", "reason"}
    assert "status_history" in schemas["AdminOrderResponse"]["properties"]
    assert "password_hash" not in schemas["AdminOrderResponse"]["properties"]
    assert "session_id" not in schemas["AdminOrderResponse"]["properties"]