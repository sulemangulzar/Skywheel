from __future__ import annotations

from io import BytesIO
from urllib.parse import urlparse
from uuid import UUID, uuid4

from fastapi import HTTPException, UploadFile, status
from sqlmodel.ext.asyncio.session import AsyncSession

from backend.core.config import settings
from backend.models.product_images import ProductImage
from backend.repositories.product_image_repository import ProductImageRepository
from backend.repositories.product_repository import ProductRepository
from backend.schemas.product import ProductImageReorderRequest, ProductImageResponse
from backend.services.storage import StorageError, storage


SUPPORTED_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}


def _detect_image_type(content: bytes) -> tuple[str, str] | None:
    if content.startswith(b"\xff\xd8\xff"):
        return "image/jpeg", ".jpg"
    if content.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png", ".png"
    if len(content) >= 12 and content[:4] == b"RIFF" and content[8:12] == b"WEBP":
        return "image/webp", ".webp"
    return None


async def upload_product_image(
    session: AsyncSession, product_id: UUID, upload: UploadFile
) -> ProductImageResponse:
    if await ProductRepository(session).get_by_id(product_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    content = await upload.read(settings.r2_max_upload_bytes + 1)
    if not content:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Image is empty")
    if len(content) > settings.r2_max_upload_bytes:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Image is too large")

    detected = _detect_image_type(content)
    if detected is None or upload.content_type not in SUPPORTED_TYPES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported image")
    content_type, extension = detected
    key = f"products/{product_id}/{uuid4()}{extension}"

    try:
        await storage.upload(key, BytesIO(content), content_type)
        image = ProductImage(
            product_id=product_id,
            image_url=storage.public_url(key),
            display_order=await ProductImageRepository(session).next_display_order(product_id),
        )
        image = await ProductImageRepository(session).create(image)
    except StorageError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Image storage unavailable") from exc
    except Exception:
        await session.rollback()
        try:
            await storage.delete(key)
        except StorageError:
            pass
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Image could not be saved")

    return ProductImageResponse.model_validate(image)


def _storage_key(image_url: str) -> str:
    public_url = settings.r2_public_url
    if not public_url:
        raise StorageError("R2_PUBLIC_URL is not configured")
    prefix = public_url.rstrip("/") + "/"
    if not image_url.startswith(prefix):
        raise StorageError("Image URL is not controlled by R2 public storage")
    key = urlparse(image_url).path.lstrip("/")
    if not key.startswith("products/"):
        raise StorageError("Image key is outside the product namespace")
    return key


async def list_product_images(session: AsyncSession, product_id: UUID) -> list[ProductImageResponse]:
    if await ProductRepository(session).get_by_id(product_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    images = await ProductImageRepository(session).list_for_product(product_id)
    return [ProductImageResponse.model_validate(image) for image in images]


async def get_product_image(session: AsyncSession, product_id: UUID, image_id: UUID) -> ProductImageResponse:
    if await ProductRepository(session).get_by_id(product_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    image = await ProductImageRepository(session).get_for_product(product_id, image_id)
    if image is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image not found")
    return ProductImageResponse.model_validate(image)


async def delete_product_image(session: AsyncSession, product_id: UUID, image_id: UUID) -> None:
    if await ProductRepository(session).get_by_id(product_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    repository = ProductImageRepository(session)
    image = await repository.get_for_product(product_id, image_id)
    if image is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image not found")
    try:
        await storage.delete(_storage_key(image.image_url))
    except StorageError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Image storage unavailable") from exc
    await session.delete(image)
    remaining = await repository.list_for_product(product_id)
    remaining = [item for item in remaining if item.id != image_id]
    for order, item in enumerate(remaining):
        item.display_order = order
    await repository.save_all(remaining)


async def reorder_product_images(
    session: AsyncSession, product_id: UUID, request: ProductImageReorderRequest
) -> list[ProductImageResponse]:
    if await ProductRepository(session).get_by_id(product_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    repository = ProductImageRepository(session)
    images = await repository.list_for_product(product_id)
    by_id = {image.id: image for image in images}
    if len(request.image_ids) != len(set(request.image_ids)) or set(request.image_ids) != set(by_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Image IDs must match this product exactly")
    ordered = [by_id[image_id] for image_id in request.image_ids]
    for order, image in enumerate(ordered):
        image.display_order = order
    await repository.save_all(ordered)
    return [ProductImageResponse.model_validate(image) for image in ordered]
