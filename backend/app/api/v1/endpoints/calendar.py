"""
Calendar Module - FastAPI Router
TOP WorX ERP System

Register in api.py:
    from app.api.v1.endpoints import calendar
    api_router.include_router(calendar.router, prefix="/calendar", tags=["Calendar"])
"""
from __future__ import annotations

from datetime import datetime
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status

from app.api.deps import CurrentUser, DBDep
from app.crud.calendar import calendar_crud
from app.models.calendar import EventType
from app.schemas.calendar import EventCreate, EventResponse, EventTypeItem, EventUpdate

router = APIRouter()


@router.get("/events", response_model=list[EventResponse])
async def list_events(
    db: DBDep,
    current_user: CurrentUser,
    start_from: Optional[datetime] = None,
    start_to: Optional[datetime] = None,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[EventResponse]:
    _, rows = await calendar_crud.list(
        db, start_from=start_from, start_to=start_to, offset=offset, limit=limit
    )
    return [EventResponse.model_validate(r) for r in rows]


@router.post("/events", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
async def create_event(
    data: EventCreate, db: DBDep, current_user: CurrentUser
) -> EventResponse:
    obj = await calendar_crud.create(db, data, user_id=current_user.id)
    await db.commit()
    return EventResponse.model_validate(obj)


@router.get("/events/types", response_model=list[EventTypeItem])
async def get_event_types(current_user: CurrentUser) -> list[EventTypeItem]:
    return [EventTypeItem(value=e.value, label=e.value.capitalize()) for e in EventType]


@router.get("/events/{event_id}", response_model=EventResponse)
async def get_event(event_id: int, db: DBDep, current_user: CurrentUser) -> EventResponse:
    obj = await calendar_crud.get(db, event_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    return EventResponse.model_validate(obj)


@router.put("/events/{event_id}", response_model=EventResponse)
async def update_event(
    event_id: int, data: EventUpdate, db: DBDep, current_user: CurrentUser
) -> EventResponse:
    obj = await calendar_crud.get(db, event_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    obj = await calendar_crud.update(db, obj, data, user_id=current_user.id)
    await db.commit()
    return EventResponse.model_validate(obj)


@router.delete("/events/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_event(event_id: int, db: DBDep, current_user: CurrentUser) -> None:
    obj = await calendar_crud.get(db, event_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    await calendar_crud.delete(db, obj, user_id=current_user.id)
    await db.commit()


@router.post("/events/{event_id}/remind", status_code=status.HTTP_202_ACCEPTED)
async def send_reminder(event_id: int, db: DBDep, current_user: CurrentUser) -> dict:
    obj = await calendar_crud.get(db, event_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    # NOTE: dispatch reminder via notification service here
    return {"detail": "Reminder queued", "event_id": event_id}
