"""
Notifications Module - FastAPI Router
TOP WorX ERP System

Register in api.py:
    from app.api.v1.endpoints import notifications
    api_router.include_router(notifications.router, prefix="/notifications", tags=["Notifications"])
"""
from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query, status

from app.api.deps import CurrentUser, DBDep
from app.crud.notifications import notification_crud, preference_crud
from app.schemas.notifications import (
    NotificationResponse,
    NotificationSend,
    PreferenceResponse,
    PreferenceUpdate,
)

router = APIRouter()


@router.get("", response_model=list[NotificationResponse])
async def list_notifications(
    db: DBDep,
    current_user: CurrentUser,
    is_read: bool | None = None,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[NotificationResponse]:
    _, rows = await notification_crud.list_for_user(
        db, current_user.id, is_read=is_read, offset=offset, limit=limit
    )
    return [NotificationResponse.model_validate(r) for r in rows]


@router.post("/{notif_id}/read", response_model=NotificationResponse)
async def mark_read(notif_id: int, db: DBDep, current_user: CurrentUser) -> NotificationResponse:
    obj = await notification_crud.get(db, notif_id)
    if not obj or obj.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found")
    obj = await notification_crud.mark_read(db, obj)
    await db.commit()
    return NotificationResponse.model_validate(obj)


@router.post("/read-all", status_code=status.HTTP_200_OK)
async def mark_all_read(db: DBDep, current_user: CurrentUser) -> dict:
    updated = await notification_crud.mark_all_read(db, current_user.id)
    await db.commit()
    return {"detail": f"{updated} notifications marked as read"}


@router.delete("/{notif_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_notification(notif_id: int, db: DBDep, current_user: CurrentUser) -> None:
    obj = await notification_crud.get(db, notif_id)
    if not obj or obj.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found")
    await notification_crud.delete(db, obj)
    await db.commit()


@router.get("/settings", response_model=list[PreferenceResponse])
async def get_notification_preferences(db: DBDep, current_user: CurrentUser) -> list[PreferenceResponse]:
    rows = await preference_crud.list_for_user(db, current_user.id)
    return [PreferenceResponse.model_validate(r) for r in rows]


@router.put("/settings", response_model=PreferenceResponse)
async def update_notification_preference(
    data: PreferenceUpdate, db: DBDep, current_user: CurrentUser
) -> PreferenceResponse:
    obj = await preference_crud.upsert(db, current_user.id, data)
    await db.commit()
    return PreferenceResponse.model_validate(obj)


@router.post("/send", response_model=NotificationResponse, status_code=status.HTTP_201_CREATED)
async def send_notification(
    data: NotificationSend, db: DBDep, current_user: CurrentUser
) -> NotificationResponse:
    # Internal admin endpoint — add role check as needed
    obj = await notification_crud.create(db, data)
    await db.commit()
    return NotificationResponse.model_validate(obj)
