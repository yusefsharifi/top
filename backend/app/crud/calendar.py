"""
Calendar Module - CRUD Layer
TOP WorX ERP System
"""
from __future__ import annotations

from datetime import datetime
from typing import Optional, Sequence

from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.calendar import CalendarEvent
from app.schemas.calendar import EventCreate, EventUpdate


class CalendarCRUD:
    async def get(self, db: AsyncSession, event_id: int) -> Optional[CalendarEvent]:
        result = await db.execute(
            select(CalendarEvent).where(CalendarEvent.id == event_id, CalendarEvent.is_active == True)
        )
        return result.scalar_one_or_none()

    async def list(
        self,
        db: AsyncSession,
        *,
        start_from: Optional[datetime] = None,
        start_to: Optional[datetime] = None,
        created_by: Optional[int] = None,
        offset: int = 0,
        limit: int = 50,
    ) -> tuple[int, Sequence[CalendarEvent]]:
        conditions = [CalendarEvent.is_active == True]
        if start_from:
            conditions.append(CalendarEvent.start_time >= start_from)
        if start_to:
            conditions.append(CalendarEvent.start_time <= start_to)
        if created_by:
            conditions.append(CalendarEvent.created_by == created_by)
        where = and_(*conditions)
        count = await db.execute(select(func.count()).select_from(CalendarEvent).where(where))
        rows = await db.execute(
            select(CalendarEvent).where(where).order_by(CalendarEvent.start_time).offset(offset).limit(limit)
        )
        return count.scalar_one(), rows.scalars().all()

    async def create(self, db: AsyncSession, data: EventCreate, *, user_id: int) -> CalendarEvent:
        obj = CalendarEvent(**data.model_dump(), created_by=user_id, updated_by=user_id)
        db.add(obj)
        await db.flush()
        await db.refresh(obj)
        return obj

    async def update(self, db: AsyncSession, obj: CalendarEvent, data: EventUpdate, *, user_id: int) -> CalendarEvent:
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(obj, field, value)
        obj.updated_by = user_id
        await db.flush()
        await db.refresh(obj)
        return obj

    async def delete(self, db: AsyncSession, obj: CalendarEvent, *, user_id: int) -> None:
        obj.is_active = False
        obj.updated_by = user_id
        await db.flush()


calendar_crud = CalendarCRUD()
