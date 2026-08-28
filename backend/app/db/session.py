"""
backend/app/db/session.py

FIXES APPLIED:
  WINDOWS-DEV: Now calls settings.get_async_database_url() instead of
               settings.DATABASE_URL (which was a @property that always
               returned postgresql+asyncpg://).

               When .env contains:
                   DATABASE_URL=sqlite+aiosqlite:///./app.db
               the async engine connects to the local SQLite file.

               SQLite does not support pool_size / max_overflow — those
               kwargs are silently omitted when the URL starts with "sqlite".

  POSTGRES: Behaviour is unchanged for PostgreSQL deployments.
"""
from typing import AsyncGenerator

from sqlalchemy import create_engine
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import settings


def _make_async_engine():
    url = settings.get_async_database_url()
    is_sqlite = url.startswith("sqlite")

    if is_sqlite:
        # SQLite does not support connection pooling parameters
        return create_async_engine(
            url,
            echo=settings.DEBUG,
            connect_args={"check_same_thread": False},  # needed for SQLite
        )
    else:
        return create_async_engine(
            url,
            pool_pre_ping=True,
            pool_size=10,
            max_overflow=20,
            echo=settings.DEBUG,
        )


async_engine = _make_async_engine()

AsyncSessionLocal = async_sessionmaker(
    async_engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency — yields an async DB session."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise


# ---------------------------------------------------------------------------
# Sync engine (Alembic / setup_db.py / init_db.py)
# ---------------------------------------------------------------------------

def _make_sync_engine():
    url = settings.get_sync_database_url()
    is_sqlite = url.startswith("sqlite")

    if is_sqlite:
        return create_engine(
            url,
            connect_args={"check_same_thread": False},
        )
    else:
        return create_engine(url, pool_pre_ping=True)


sync_engine = _make_sync_engine()

SyncSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=sync_engine,
)


def get_sync_db():
    """Synchronous session for scripts and Alembic."""
    db = SyncSessionLocal()
    try:
        yield db
    finally:
        db.close()
