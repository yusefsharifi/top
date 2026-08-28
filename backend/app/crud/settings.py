"""
Settings Module - CRUD Layer
TOP WorX ERP System
"""
from __future__ import annotations

from typing import Optional, Sequence

from sqlalchemy import and_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.settings import BackupJob, SettingCategory, SystemSetting
from app.schemas.settings import SettingUpdate


class SettingsCRUD:
    async def get_by_category(
        self, db: AsyncSession, category: SettingCategory
    ) -> Sequence[SystemSetting]:
        result = await db.execute(
            select(SystemSetting).where(SystemSetting.category == category).order_by(SystemSetting.key)
        )
        return result.scalars().all()

    async def get_by_key(
        self, db: AsyncSession, category: SettingCategory, key: str
    ) -> Optional[SystemSetting]:
        result = await db.execute(
            select(SystemSetting).where(
                and_(SystemSetting.category == category, SystemSetting.key == key)
            )
        )
        return result.scalar_one_or_none()

    async def upsert(
        self,
        db: AsyncSession,
        category: SettingCategory,
        key: str,
        data: SettingUpdate,
        *,
        user_id: int,
    ) -> SystemSetting:
        obj = await self.get_by_key(db, category, key)
        if obj:
            for field, value in data.model_dump(exclude_unset=True).items():
                setattr(obj, field, value)
            obj.last_modified_by = user_id
        else:
            obj = SystemSetting(
                category=category,
                key=key,
                value=data.value,
                description=data.description,
                last_modified_by=user_id,
            )
            db.add(obj)
        await db.flush()
        await db.refresh(obj)
        return obj


class BackupCRUD:
    async def create(self, db: AsyncSession, *, user_id: int) -> BackupJob:
        obj = BackupJob(status="pending", triggered_by=user_id)
        db.add(obj)
        await db.flush()
        await db.refresh(obj)
        return obj

    async def get_latest(self, db: AsyncSession) -> Optional[BackupJob]:
        result = await db.execute(
            select(BackupJob).order_by(BackupJob.id.desc()).limit(1)
        )
        return result.scalar_one_or_none()


settings_crud = SettingsCRUD()
backup_crud = BackupCRUD()
