# backend/app/database.py
# Compatibility shim — maps legacy 'app.database' imports to the real session module.
from app.db.session import get_db, get_sync_db, AsyncSessionLocal, SyncSessionLocal, async_engine, sync_engine
from app.db.base_class import Base

__all__ = ['get_db', 'get_sync_db', 'AsyncSessionLocal', 'SyncSessionLocal', 'async_engine', 'sync_engine', 'Base']
