"""
Settings Module - FastAPI Router
TOP WorX ERP System

Register in api.py:
    from app.api.v1.endpoints import settings
    api_router.include_router(settings.router, prefix="/settings", tags=["Settings"])
"""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, HTTPException, status

from app.api.deps import CurrentUser, DBDep
from app.crud.settings import backup_crud, settings_crud
from app.models.settings import SettingCategory
from app.schemas.settings import BackupJobResponse, SettingResponse, SettingUpdate

router = APIRouter()


# ===========================================================================
# SYSTEM SETTINGS
# ===========================================================================
@router.get("/system", response_model=list[SettingResponse])
async def get_system_settings(db: DBDep, current_user: CurrentUser) -> list[SettingResponse]:
    rows = await settings_crud.get_by_category(db, SettingCategory.SYSTEM)
    return [SettingResponse.model_validate(r) for r in rows]


@router.put("/system", response_model=list[SettingResponse])
async def update_system_settings(
    data: dict[str, SettingUpdate],
    db: DBDep,
    current_user: CurrentUser,
) -> list[SettingResponse]:
    results = []
    for key, update in data.items():
        obj = await settings_crud.upsert(db, SettingCategory.SYSTEM, key, update, user_id=current_user.id)
        results.append(SettingResponse.model_validate(obj))
    await db.commit()
    return results


# ===========================================================================
# SECURITY SETTINGS
# ===========================================================================
@router.get("/security/{key}", response_model=SettingResponse)
async def get_security_setting(key: str, db: DBDep, current_user: CurrentUser) -> SettingResponse:
    obj = await settings_crud.get_by_key(db, SettingCategory.SECURITY, key)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Security setting '{key}' not found")
    return SettingResponse.model_validate(obj)


@router.put("/security/{key}", response_model=SettingResponse)
async def update_security_setting(
    key: str, data: SettingUpdate, db: DBDep, current_user: CurrentUser
) -> SettingResponse:
    obj = await settings_crud.upsert(db, SettingCategory.SECURITY, key, data, user_id=current_user.id)
    await db.commit()
    return SettingResponse.model_validate(obj)


# ===========================================================================
# NOTIFICATION SETTINGS
# ===========================================================================
@router.get("/notifications", response_model=list[SettingResponse])
async def get_notification_settings(db: DBDep, current_user: CurrentUser) -> list[SettingResponse]:
    rows = await settings_crud.get_by_category(db, SettingCategory.NOTIFICATIONS)
    return [SettingResponse.model_validate(r) for r in rows]


@router.put("/notifications", response_model=list[SettingResponse])
async def update_notification_settings(
    data: dict[str, SettingUpdate],
    db: DBDep,
    current_user: CurrentUser,
) -> list[SettingResponse]:
    results = []
    for key, update in data.items():
        obj = await settings_crud.upsert(db, SettingCategory.NOTIFICATIONS, key, update, user_id=current_user.id)
        results.append(SettingResponse.model_validate(obj))
    await db.commit()
    return results


# ===========================================================================
# INTEGRATIONS
# ===========================================================================
@router.get("/integrations", response_model=list[SettingResponse])
async def get_integration_settings(db: DBDep, current_user: CurrentUser) -> list[SettingResponse]:
    rows = await settings_crud.get_by_category(db, SettingCategory.INTEGRATIONS)
    return [SettingResponse.model_validate(r) for r in rows]


# ===========================================================================
# BACKUP
# ===========================================================================
@router.post("/backup", response_model=BackupJobResponse, status_code=status.HTTP_202_ACCEPTED)
async def trigger_backup(db: DBDep, current_user: CurrentUser) -> BackupJobResponse:
    obj = await backup_crud.create(db, user_id=current_user.id)
    await db.commit()
    # NOTE: actual backup logic should be dispatched to a background task here
    return BackupJobResponse.model_validate(obj)


@router.get("/backup/status", response_model=BackupJobResponse)
async def backup_status(db: DBDep, current_user: CurrentUser) -> BackupJobResponse:
    obj = await backup_crud.get_latest(db)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No backup jobs found")
    return BackupJobResponse.model_validate(obj)
