import re
from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).resolve().parents[3] / ".env"


class Settings(BaseSettings):
    database_url: str
    environment: Literal["production", "development", "test"] = "development"
    sql_echo: bool = False
    db_pool_size: int = 5
    db_max_overflow: int = 5
    db_pool_pre_ping: bool = False  # Set DB_POOL_PRE_PING=false in your local .env
    docs_enabled: bool
    log_level: Literal["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"] = "INFO"
    cors_origins: list[str] = Field(
            default_factory=lambda: ["http://localhost:3000", "http://127.0.0.1:3000"]
        )
    jwt_secret_key: str | None = None
    jwt_algorithm: Literal["HS256"] = "HS256"
    access_token_expire_minutes: int = 15
    refresh_token_expire_days: int = 30
    refresh_cookie_secure: bool = True
    refresh_cookie_samesite: Literal["lax", "strict", "none"] = "lax"
    r2_access_key_id: str | None = None
    r2_secret_access_key: str | None = None
    r2_bucket_name: str | None = None
    r2_endpoint_url: str | None = None
    r2_region: str = "auto"
    r2_public_url: str | None = None
    r2_max_upload_bytes: int = 5 * 1024 * 1024
    whatsapp_business_phone: str | None = None

    @field_validator("cors_origins")
    @classmethod
    def validate_cors_origins(cls, value: list[str]) -> list[str]:
        origins = [origin.strip().rstrip("/") for origin in value if origin.strip()]
        if "*" in origins:
            raise ValueError(
                "CORS_ORIGINS cannot contain '*' when credentials are enabled"
            )
        if any(
            "*" in origin or "/" in origin.split("://", 1)[-1] for origin in origins
        ):
            raise ValueError(
                "CORS_ORIGINS must contain exact origins, not wildcards or paths"
            )
        return list(dict.fromkeys(origins))

    @field_validator("whatsapp_business_phone")
    @classmethod
    def validate_whatsapp_phone(cls, value: str | None) -> str | None:
        if value is not None and not re.fullmatch(r"\d{8,15}", value):
            raise ValueError("WHATSAPP_BUSINESS_PHONE must contain 8-15 digits")
        return value

    @field_validator("sql_echo")
    @classmethod
    def validate_sql_echo(cls, value: bool, info) -> bool:
        if value and info.data.get("environment") != "development":
            raise ValueError("SQL_ECHO is only allowed in development")
        return value

    @model_validator(mode="after")
    def validate_security_configuration(self) -> "Settings":
        if self.environment == "production":
            if not self.jwt_secret_key or len(self.jwt_secret_key.strip()) < 32:
                raise ValueError(
                    "JWT_SECRET_KEY must be at least 32 characters in production"
                )
            if self.docs_enabled:
                raise ValueError("DOCS_ENABLED cannot be enabled in production")
            if not self.refresh_cookie_secure:
                raise ValueError("Authentication cookies must be Secure in production")
            if any(not origin.startswith("https://") for origin in self.cors_origins):
                raise ValueError("Production CORS_ORIGINS must use HTTPS")
        if self.refresh_cookie_samesite == "none" and not self.refresh_cookie_secure:
            raise ValueError("Refresh cookies using SameSite=None must be Secure")
        if self.jwt_secret_key is not None and not self.jwt_secret_key.strip():
            raise ValueError("JWT_SECRET_KEY cannot be blank")
        return self

    @field_validator("refresh_cookie_secure")
    @classmethod
    def validate_cookie_security(cls, value: bool, info) -> bool:
        if not value and info.data.get("environment") not in {"development", "test"}:
            raise ValueError(
                "Cookie Secure flags can only be disabled in development or test"
            )
        return value

    model_config = SettingsConfigDict(
        env_file=None, env_file_encoding="utf-8", extra="ignore"
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = Settings(_env_file=ENV_FILE)
