"""
Notifications Module - CRUD Layer
TOP WorX ERP System
"""
from __future__ import annotations

from typing import Optional, Sequence

from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.notifications import Notification, NotificationPreference, NotificationType
from app.schemas.notifications import NotificationSend, PreferenceUpdate


class NotificationCRUD:
    async def get(self, db: AsyncSession, notif_id: int) -> Optional[Notification]:
        result = await db.execute(
            select(Notification).where(Notification.id == notif_id, Notification.is_active == True)
        )
        return result.scalar_one_or_none()

    async def list_for_user(
        self,
        db: AsyncSession,
        user_id: int,
        *,
        is_read: Optional[bool] = None,
        offset: int = 0,
        limit: int = 50,
    ) -> tuple[int, Sequence[Notification]]:
        conditions = [Notification.user_id == user_id, Notification.is_active == True]
        if is_read is not None:
            conditions.append(Notification.is_read == is_read)
        where = and_(*conditions)
        count = await db.execute(select(func.count()).select_from(Notification).where(where))
        rows = await db.execute(
            select(Notification).where(where).order_by(Notification.created_at.desc()).offset(offset).limit(limit)
        )
        return count.scalar_one(), rows.scalars().all()

    async def create(self, db: AsyncSession, data: NotificationSend) -> Notification:
        obj = Notification(**data.model_dump())
        db.add(obj)
        await db.flush()
        await db.refresh(obj)
        return obj

    async def mark_read(self, db: AsyncSession, obj: Notification) -> Notification:
        obj.is_read = True
        await db.flush()
        return obj

    async def mark_all_read(self, db: AsyncSession, user_id: int) -> int:
        from sqlalchemy import update
        result = await db.execute(
            update(Notification)
            .where(and_(Notification.user_id == user_id, Notification.is_read == False))
            .values(is_read=True)
        )
        return result.rowcount  # type: ignore[return-value]

    async def delete(self, db: AsyncSession, obj: Notification) -> None:
        obj.is_active = False
        await db.flush()


class PreferenceCRUD:
    async def list_for_user(self, db: AsyncSession, user_id: int) -> Sequence[NotificationPreference]:
        result = await db.execute(
            select(NotificationPreference).where(NotificationPreference.user_id == user_id)
        )
        return result.scalars().all()

    async def upsert(self, db: AsyncSession, user_id: int, data: PreferenceUpdate) -> NotificationPreference:
        result = await db.execute(
            select(NotificationPreference).where(
                and_(
                    NotificationPreference.user_id == user_id,
                    NotificationPreference.channel == data.channel,
                    NotificationPreference.event_type == data.event_type,
                )
            )
        )
        obj = result.scalar_one_or_none()
        if obj:
            obj.is_enabled = data.is_enabled
        else:
            obj = NotificationPreference(user_id=user_id, **data.model_dump())
            db.add(obj)
        await db.flush()
        await db.refresh(obj)
        return obj


notification_crud = NotificationCRUD()
preference_crud = PreferenceCRUD()
