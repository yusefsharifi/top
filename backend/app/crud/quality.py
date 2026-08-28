"""
Quality Module - CRUD Layer
TOP WorX ERP System
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional, Sequence

from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.quality import (
    NonConformance,
    NonConformanceStatus,
    QualityAudit,
    QualityInspection,
    QualityStandard,
)
from app.schemas.quality import (
    AuditCreate,
    AuditUpdate,
    InspectionCreate,
    InspectionUpdate,
    NonConformanceCreate,
    NonConformanceResolve,
)


class InspectionCRUD:
    async def get(self, db: AsyncSession, inspection_id: int) -> Optional[QualityInspection]:
        result = await db.execute(
            select(QualityInspection).where(
                QualityInspection.id == inspection_id,
                QualityInspection.is_active == True,
            )
        )
        return result.scalar_one_or_none()

    async def list(
        self,
        db: AsyncSession,
        *,
        is_active: Optional[bool] = True,
        offset: int = 0,
        limit: int = 50,
    ) -> tuple[int, Sequence[QualityInspection]]:
        conditions = []
        if is_active is not None:
            conditions.append(QualityInspection.is_active == is_active)
        where = and_(*conditions) if conditions else True
        count = await db.execute(select(func.count()).select_from(QualityInspection).where(where))
        rows = await db.execute(
            select(QualityInspection).where(where).offset(offset).limit(limit).order_by(QualityInspection.id.desc())
        )
        return count.scalar_one(), rows.scalars().all()

    async def create(self, db: AsyncSession, data: InspectionCreate, *, user_id: int) -> QualityInspection:
        obj = QualityInspection(**data.model_dump(), created_by=user_id, updated_by=user_id)
        db.add(obj)
        await db.flush()
        await db.refresh(obj)
        return obj

    async def update(self, db: AsyncSession, obj: QualityInspection, data: InspectionUpdate, *, user_id: int) -> QualityInspection:
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(obj, field, value)
        obj.updated_by = user_id
        await db.flush()
        await db.refresh(obj)
        return obj


class AuditCRUD:
    async def get(self, db: AsyncSession, audit_id: int) -> Optional[QualityAudit]:
        result = await db.execute(
            select(QualityAudit).where(QualityAudit.id == audit_id, QualityAudit.is_active == True)
        )
        return result.scalar_one_or_none()

    async def list(
        self,
        db: AsyncSession,
        *,
        is_active: Optional[bool] = True,
        offset: int = 0,
        limit: int = 50,
    ) -> tuple[int, Sequence[QualityAudit]]:
        conditions = []
        if is_active is not None:
            conditions.append(QualityAudit.is_active == is_active)
        where = and_(*conditions) if conditions else True
        count = await db.execute(select(func.count()).select_from(QualityAudit).where(where))
        rows = await db.execute(
            select(QualityAudit).where(where).offset(offset).limit(limit).order_by(QualityAudit.id.desc())
        )
        return count.scalar_one(), rows.scalars().all()

    async def create(self, db: AsyncSession, data: AuditCreate, *, user_id: int) -> QualityAudit:
        obj = QualityAudit(**data.model_dump(), created_by=user_id, updated_by=user_id)
        db.add(obj)
        await db.flush()
        await db.refresh(obj)
        return obj

    async def update(self, db: AsyncSession, obj: QualityAudit, data: AuditUpdate, *, user_id: int) -> QualityAudit:
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(obj, field, value)
        obj.updated_by = user_id
        await db.flush()
        await db.refresh(obj)
        return obj


class StandardCRUD:
    async def list(
        self, db: AsyncSession, *, offset: int = 0, limit: int = 50
    ) -> tuple[int, Sequence[QualityStandard]]:
        where = QualityStandard.is_active == True
        count = await db.execute(select(func.count()).select_from(QualityStandard).where(where))
        rows = await db.execute(
            select(QualityStandard).where(where).offset(offset).limit(limit)
        )
        return count.scalar_one(), rows.scalars().all()


class NonConformanceCRUD:
    async def get(self, db: AsyncSession, nc_id: int) -> Optional[NonConformance]:
        result = await db.execute(
            select(NonConformance).where(NonConformance.id == nc_id, NonConformance.is_active == True)
        )
        return result.scalar_one_or_none()

    async def list(
        self, db: AsyncSession, *, is_active: Optional[bool] = True, offset: int = 0, limit: int = 50
    ) -> tuple[int, Sequence[NonConformance]]:
        conditions = []
        if is_active is not None:
            conditions.append(NonConformance.is_active == is_active)
        where = and_(*conditions) if conditions else True
        count = await db.execute(select(func.count()).select_from(NonConformance).where(where))
        rows = await db.execute(
            select(NonConformance).where(where).offset(offset).limit(limit).order_by(NonConformance.id.desc())
        )
        return count.scalar_one(), rows.scalars().all()

    async def create(self, db: AsyncSession, data: NonConformanceCreate, *, user_id: int) -> NonConformance:
        obj = NonConformance(**data.model_dump(), created_by=user_id, updated_by=user_id)
        db.add(obj)
        await db.flush()
        await db.refresh(obj)
        return obj

    async def resolve(
        self, db: AsyncSession, obj: NonConformance, data: NonConformanceResolve, *, user_id: int
    ) -> NonConformance:
        obj.resolution_notes = data.resolution_notes
        obj.resolved_by = user_id
        obj.resolved_at = datetime.now(timezone.utc)
        obj.status = NonConformanceStatus.RESOLVED
        obj.updated_by = user_id
        await db.flush()
        await db.refresh(obj)
        return obj


inspection_crud = InspectionCRUD()
audit_crud = AuditCRUD()
standard_crud = StandardCRUD()
nc_crud = NonConformanceCRUD()
