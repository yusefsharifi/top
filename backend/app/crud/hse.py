"""
HSE Module - CRUD Layer
TOP WorX ERP System
"""
from __future__ import annotations

from typing import Optional, Sequence

from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.hse import (
    HSEIncident,
    IncidentSeverity,
    IncidentStatus,
    RiskAssessment,
    RiskLevel,
    SafetyInspection,
    SafetyInspectionStatus,
)
from app.schemas.hse import (
    IncidentCreate,
    IncidentInvestigateRequest,
    IncidentUpdate,
    RiskAssessmentCreate,
    RiskAssessmentUpdate,
)


class IncidentCRUD:
    async def get(self, db: AsyncSession, incident_id: int) -> Optional[HSEIncident]:
        result = await db.execute(
            select(HSEIncident).where(
                HSEIncident.id == incident_id, HSEIncident.is_active == True
            )
        )
        return result.scalar_one_or_none()

    async def list(
        self,
        db: AsyncSession,
        *,
        status: Optional[IncidentStatus] = None,
        severity: Optional[IncidentSeverity] = None,
        is_active: Optional[bool] = True,
        offset: int = 0,
        limit: int = 50,
    ) -> tuple[int, Sequence[HSEIncident]]:
        conditions = []
        if is_active is not None:
            conditions.append(HSEIncident.is_active == is_active)
        if status:
            conditions.append(HSEIncident.status == status)
        if severity:
            conditions.append(HSEIncident.severity == severity)
        where = and_(*conditions) if conditions else True
        count = await db.execute(select(func.count()).select_from(HSEIncident).where(where))
        rows = await db.execute(
            select(HSEIncident)
            .where(where)
            .order_by(HSEIncident.id.desc())
            .offset(offset)
            .limit(limit)
        )
        return count.scalar_one(), rows.scalars().all()

    async def create(
        self, db: AsyncSession, data: IncidentCreate, *, user_id: int
    ) -> HSEIncident:
        obj = HSEIncident(
            **data.model_dump(),
            reporter_id=user_id,
            created_by=user_id,
            updated_by=user_id,
        )
        db.add(obj)
        await db.flush()
        await db.refresh(obj)
        return obj

    async def update(
        self, db: AsyncSession, obj: HSEIncident, data: IncidentUpdate, *, user_id: int
    ) -> HSEIncident:
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(obj, field, value)
        obj.updated_by = user_id
        await db.flush()
        await db.refresh(obj)
        return obj

    async def start_investigation(
        self,
        db: AsyncSession,
        obj: HSEIncident,
        data: IncidentInvestigateRequest,
        *,
        user_id: int,
    ) -> HSEIncident:
        obj.status = IncidentStatus.INVESTIGATING
        if data.investigation_notes is not None:
            obj.investigation_notes = data.investigation_notes
        obj.investigator_id = data.investigator_id or user_id
        obj.updated_by = user_id
        await db.flush()
        await db.refresh(obj)
        return obj

    async def dashboard_stats(self, db: AsyncSession) -> dict:
        """
        Performance: replaces 3 full-table fetches + Python counting with
        3 targeted COUNT queries using SQL WHERE filters.
        """
        from sqlalchemy import case as sa_case

        # Incidents: total, open (reported+investigating), critical
        inc_agg = (await db.execute(
            select(
                func.count(HSEIncident.id).label("total"),
                func.sum(sa_case(
                    (HSEIncident.status.in_([IncidentStatus.REPORTED, IncidentStatus.INVESTIGATING]), 1),
                    else_=0,
                )).label("open"),
                func.sum(sa_case(
                    (HSEIncident.severity == IncidentSeverity.CRITICAL, 1), else_=0
                )).label("critical"),
            ).where(HSEIncident.is_active == True)
        )).one()

        # Risk assessments: total, high/critical risk
        risk_agg = (await db.execute(
            select(
                func.count(RiskAssessment.id).label("total"),
                func.sum(sa_case(
                    (RiskAssessment.risk_level.in_([RiskLevel.HIGH, RiskLevel.CRITICAL]), 1),
                    else_=0,
                )).label("high_risk"),
            ).where(RiskAssessment.is_active == True)
        )).one()

        # Safety inspections: total, pending (scheduled+in_progress)
        insp_agg = (await db.execute(
            select(
                func.count(SafetyInspection.id).label("total"),
                func.sum(sa_case(
                    (SafetyInspection.status.in_([
                        SafetyInspectionStatus.SCHEDULED,
                        SafetyInspectionStatus.IN_PROGRESS,
                    ]), 1),
                    else_=0,
                )).label("pending"),
            ).where(SafetyInspection.is_active == True)
        )).one()

        return {
            "total_incidents":       inc_agg.total or 0,
            "open_incidents":        inc_agg.open or 0,
            "critical_incidents":    inc_agg.critical or 0,
            "total_risk_assessments": risk_agg.total or 0,
            "high_risk_count":       risk_agg.high_risk or 0,
            "total_inspections":     insp_agg.total or 0,
            "pending_inspections":   insp_agg.pending or 0,
        }


class RiskAssessmentCRUD:
    async def get(self, db: AsyncSession, ra_id: int) -> Optional[RiskAssessment]:
        result = await db.execute(
            select(RiskAssessment).where(
                RiskAssessment.id == ra_id, RiskAssessment.is_active == True
            )
        )
        return result.scalar_one_or_none()

    async def list(
        self,
        db: AsyncSession,
        *,
        risk_level: Optional[RiskLevel] = None,
        is_active: Optional[bool] = True,
        offset: int = 0,
        limit: int = 50,
    ) -> tuple[int, Sequence[RiskAssessment]]:
        conditions = []
        if is_active is not None:
            conditions.append(RiskAssessment.is_active == is_active)
        if risk_level:
            conditions.append(RiskAssessment.risk_level == risk_level)
        where = and_(*conditions) if conditions else True
        count = await db.execute(select(func.count()).select_from(RiskAssessment).where(where))
        rows = await db.execute(
            select(RiskAssessment).where(where).order_by(RiskAssessment.id.desc()).offset(offset).limit(limit)
        )
        return count.scalar_one(), rows.scalars().all()

    async def create(
        self, db: AsyncSession, data: RiskAssessmentCreate, *, user_id: int
    ) -> RiskAssessment:
        obj = RiskAssessment(**data.model_dump(), created_by=user_id, updated_by=user_id)
        db.add(obj)
        await db.flush()
        await db.refresh(obj)
        return obj

    async def update(
        self, db: AsyncSession, obj: RiskAssessment, data: RiskAssessmentUpdate, *, user_id: int
    ) -> RiskAssessment:
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(obj, field, value)
        obj.updated_by = user_id
        await db.flush()
        await db.refresh(obj)
        return obj


class SafetyInspectionCRUD:
    async def list(
        self,
        db: AsyncSession,
        *,
        is_active: Optional[bool] = True,
        offset: int = 0,
        limit: int = 50,
    ) -> tuple[int, Sequence[SafetyInspection]]:
        conditions = []
        if is_active is not None:
            conditions.append(SafetyInspection.is_active == is_active)
        where = and_(*conditions) if conditions else True
        count = await db.execute(select(func.count()).select_from(SafetyInspection).where(where))
        rows = await db.execute(
            select(SafetyInspection).where(where).order_by(SafetyInspection.id.desc()).offset(offset).limit(limit)
        )
        return count.scalar_one(), rows.scalars().all()


incident_crud = IncidentCRUD()
risk_crud = RiskAssessmentCRUD()
safety_inspection_crud = SafetyInspectionCRUD()
