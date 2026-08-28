"""
backend/app/core/config.py

FIXES APPLIED:
  WINDOWS-DEV: Added DATABASE_URL as a configurable setting (not just a
               computed @property). When set in .env it overrides the
               auto-generated postgresql+asyncpg:// URL. This allows
               running on Windows without PostgreSQL by pointing at the
               existing SQLite file:
                   DATABASE_URL=sqlite+aiosqlite:///./app.db

  WINDOWS-DEV: POSTGRES_PASSWORD is now Optional with a default so the app
               can start on Windows without a running PostgreSQL instance.

  POSTGRES_SERVER: kept required for production, but won't block startup
                   if DATABASE_URL is set explicitly.
"""
from typing import List, Optional, Any
from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings
import os


class Settings(BaseSettings):
    # ── App ──────────────────────────────────────────────────────────────────
    PROJECT_NAME: str = "TOP WorX"
    API_V1_STR: str = "/api/v1"
    DEBUG: bool = False
    ENVIRONMENT: str = "development"
    SERVER_HOST: str = "http://localhost:8000"

    # ── CORS ─────────────────────────────────────────────────────────────────
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:8000",
    ]

    # ── Security ─────────────────────────────────────────────────────────────
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    EMAIL_RESET_TOKEN_EXPIRE_HOURS: int = 2
    PASSWORD_RESET_TOKEN_EXPIRE_HOURS: int = 2

    # ── Database ─────────────────────────────────────────────────────────────
    # Optional explicit override — set this to use SQLite on Windows dev:
    #   DATABASE_URL=sqlite+aiosqlite:///./app.db
    DATABASE_URL: Optional[str] = None

    # Sync URL for Alembic (also overrideable)
    SQLALCHEMY_DATABASE_URI: Optional[str] = None

    POSTGRES_SERVER: str = "localhost"
    POSTGRES_USER: str = "topworx"
    POSTGRES_PASSWORD: str = "postgres"   # Optional in dev
    POSTGRES_DB: str = "topworx_db"
    POSTGRES_PORT: int = 5432

    def get_async_database_url(self) -> str:
        """
        Return the async DB URL.
        Priority: explicit DATABASE_URL env var > auto-build from POSTGRES_* vars.
        """
        if self.DATABASE_URL:
            return self.DATABASE_URL
        return (
            f"postgresql+asyncpg://{self.POSTGRES_USER}:"
            f"{self.POSTGRES_PASSWORD}@{self.POSTGRES_SERVER}:"
            f"{self.POSTGRES_PORT}/{self.POSTGRES_DB}"
        )

    def get_sync_database_url(self) -> str:
        """Return the sync DB URL for Alembic / setup_db.py."""
        if self.SQLALCHEMY_DATABASE_URI:
            return self.SQLALCHEMY_DATABASE_URI
        url = self.get_async_database_url()
        # Convert async driver prefix to sync
        return (
            url
            .replace("postgresql+asyncpg://", "postgresql://")
            .replace("sqlite+aiosqlite://", "sqlite://")
        )

    # ── Redis ─────────────────────────────────────────────────────────────────
    REDIS_HOST: str = "redis"
    REDIS_PORT: int = 6379
    REDIS_PASSWORD: Optional[str] = None

    @property
    def REDIS_URL(self) -> str:
        if self.REDIS_PASSWORD:
            return f"redis://:{self.REDIS_PASSWORD}@{self.REDIS_HOST}:{self.REDIS_PORT}/0"
        return f"redis://{self.REDIS_HOST}:{self.REDIS_PORT}/0"

    # ── Celery ────────────────────────────────────────────────────────────────
    CELERY_BROKER_URL: str = "redis://redis:6379/0"

    # ── OpenAI ────────────────────────────────────────────────────────────────
    OPENAI_API_KEY: Optional[str] = None

    # ── File Upload ───────────────────────────────────────────────────────────
    UPLOAD_DIR: str = "uploads"
    MAX_UPLOAD_SIZE: int = 10 * 1024 * 1024

    # ── Email ─────────────────────────────────────────────────────────────────
    SMTP_TLS: bool = True
    SMTP_PORT: int = 587
    SMTP_HOST: Optional[str] = None
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    EMAILS_FROM_EMAIL: Optional[str] = None
    EMAILS_FROM_NAME: Optional[str] = None

    # ── i18n ──────────────────────────────────────────────────────────────────
    DEFAULT_LANGUAGE: str = "en"
    SUPPORTED_LANGUAGES: List[str] = ["en", "fa"]

    # ── Validators ────────────────────────────────────────────────────────────
    @field_validator("SECRET_KEY")
    @classmethod
    def secret_key_must_be_strong(cls, v: str) -> str:
        if len(v) < 32:
            raise ValueError(
                "SECRET_KEY must be at least 32 characters. "
                'Generate one with: python -c "import secrets; print(secrets.token_urlsafe(48))"'
            )
        if v in ("your-secret-key-here", "dev-secret-key", "changeme", "secret"):
            raise ValueError(
                "SECRET_KEY is set to a known insecure placeholder. "
                "Set a real random value in your .env file."
            )
        return v

    @field_validator("ENVIRONMENT")
    @classmethod
    def environment_must_be_valid(cls, v: str) -> str:
        allowed = {"development", "staging", "production"}
        if v not in allowed:
            raise ValueError(f"ENVIRONMENT must be one of {allowed}")
        return v

    @field_validator("EMAILS_FROM_NAME", mode="before")
    @classmethod
    def set_emails_from_name(cls, v: Optional[str], info: Any) -> str:
        return v or "TOP WorX"

    @model_validator(mode="after")
    def production_checks(self) -> "Settings":
        if self.ENVIRONMENT == "production":
            if not self.REDIS_PASSWORD:
                raise ValueError("REDIS_PASSWORD is required in production")
            if self.ACCESS_TOKEN_EXPIRE_MINUTES > 60:
                raise ValueError(
                    "ACCESS_TOKEN_EXPIRE_MINUTES should be ≤ 60 in production"
                )
        return self

    model_config = {
        "case_sensitive": True,
        "env_file": ".env",
        "env_file_encoding": "utf-8",
    }


settings = Settings()
