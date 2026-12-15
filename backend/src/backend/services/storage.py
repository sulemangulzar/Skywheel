from __future__ import annotations

from typing import BinaryIO

import aioboto3

from backend.core.config import Settings, settings


class StorageError(RuntimeError):
    """Safe application error for object-storage failures."""


class StorageConfigurationError(StorageError):
    """Raised when R2 configuration is incomplete."""


class R2Storage:
    def __init__(self, config: Settings = settings) -> None:
        self.config = config
        self._session = aioboto3.Session()

    def _validate_configuration(self) -> None:
        required = {
            "R2_ACCESS_KEY_ID": self.config.r2_access_key_id,
            "R2_SECRET_ACCESS_KEY": self.config.r2_secret_access_key,
            "R2_BUCKET_NAME": self.config.r2_bucket_name,
            "R2_ENDPOINT_URL": self.config.r2_endpoint_url,
        }
        missing = [name for name, value in required.items() if not value]
        if missing:
            raise StorageConfigurationError(
                f"R2 storage is not configured: missing {', '.join(missing)}"
            )
        if self.config.r2_max_upload_bytes <= 0:
            raise StorageConfigurationError("R2_MAX_UPLOAD_BYTES must be positive")

    def public_url(self, key: str) -> str:
        if not self.config.r2_public_url:
            raise StorageConfigurationError("R2_PUBLIC_URL is not configured")
        return f"{self.config.r2_public_url.rstrip('/')}/{key}"

    def _client_kwargs(self) -> dict[str, str]:
        self._validate_configuration()
        return {
            "service_name": "s3",
            "endpoint_url": self.config.r2_endpoint_url or "",
            "aws_access_key_id": self.config.r2_access_key_id or "",
            "aws_secret_access_key": self.config.r2_secret_access_key or "",
            "region_name": self.config.r2_region,
        }

    async def upload(self, key: str, content: BinaryIO, content_type: str) -> None:
        try:
            async with self._session.client(**self._client_kwargs()) as client:
                await client.put_object(
                    Bucket=self.config.r2_bucket_name,
                    Key=key,
                    Body=content,
                    ContentType=content_type,
                )
        except StorageError:
            raise
        except Exception as exc:
            raise StorageError("R2 upload failed") from exc

    async def delete(self, key: str) -> None:
        try:
            async with self._session.client(**self._client_kwargs()) as client:
                await client.delete_object(Bucket=self.config.r2_bucket_name, Key=key)
        except StorageError:
            raise
        except Exception as exc:
            raise StorageError("R2 deletion failed") from exc


storage = R2Storage()