import pytest

from backend.core.config import Settings
from backend.services.storage import R2Storage, StorageConfigurationError, StorageError


def configured_settings() -> Settings:
    return Settings(
        database_url="postgresql+asyncpg://test",
        environment="test",
        jwt_secret_key="t" * 32,
        r2_access_key_id="key",
        r2_secret_access_key="secret",
        r2_bucket_name="images",
        r2_endpoint_url="https://r2.example.com",
        r2_public_url="https://cdn.example.com",
    )


def test_storage_requires_r2_configuration() -> None:
    storage = R2Storage(
        Settings(
            database_url="postgresql+asyncpg://test",
            environment="test",
            jwt_secret_key="t" * 32,
        )
    )
    with pytest.raises(StorageConfigurationError):
        storage._validate_configuration()


def test_storage_builds_safe_public_url() -> None:
    storage = R2Storage(configured_settings())
    assert storage.public_url("products/id/image.png") == (
        "https://cdn.example.com/products/id/image.png"
    )


@pytest.mark.asyncio
async def test_storage_translates_client_failures(monkeypatch: pytest.MonkeyPatch) -> None:
    storage = R2Storage(configured_settings())

    class BrokenClient:
        async def __aenter__(self) -> "BrokenClient":
            raise RuntimeError("credentials should not leak")

        async def __aexit__(self, *args: object) -> None:
            return None

    monkeypatch.setattr(storage._session, "client", lambda **kwargs: BrokenClient())
    with pytest.raises(StorageError, match="R2 upload failed"):
        await storage.upload("products/id/image.png", b"content", "image/png")