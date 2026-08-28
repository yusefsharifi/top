"""
HSE Module - FastAPI Router
TOP WorX ERP System

Register in api.py:
    from app.api.v1.endpoints import hse
    api_router.include_router(hse.router, prefix="/hse", tags=["HSE"])
"""
from __future__ import annotations

from datetime import datetime
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import select

from app.api.deps import CurrentUser, DBDep
from app.crud.hse import incident_crud, risk_crud, safety_inspection_crud
from app.models.hse import IncidentSeverity, IncidentStatus, RiskAssessment, RiskLevel
from app.schemas.hse import (
    HSEDashboard,
    IncidentCreate,
    IncidentInvestigateRequest,
    IncidentResponse,
    IncidentUpdate,
    RiskAssessmentCreate,
    RiskAssessmentResponse,
    SafetyInspectionResponse,
)

router = APIRouter()


# ===========================================================================
# INCIDENTS
# ===========================================================================
@router.get("/incidents", response_model=list[IncidentResponse])
async def list_incidents(
    db: DBDep,
    current_user: CurrentUser,
    status: Optional[IncidentStatus] = None,
    severity: Optional[IncidentSeverity] = None,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[IncidentResponse]:
    _, rows = await incident_crud.list(
        db, status=status, severity=severity, offset=offset, limit=limit
    )
    return [IncidentResponse.model_validate(r) for r in rows]


@router.post("/incidents", response_model=IncidentResponse, status_code=status.HTTP_201_CREATED)
async def report_incident(
    data: IncidentCreate, db: DBDep, current_user: CurrentUser
) -> IncidentResponse:
    obj = await incident_crud.create(db, data, user_id=current_user.id)
    await db.commit()
    return IncidentResponse.model_validate(obj)


@router.get("/incidents/{incident_id}", response_model=IncidentResponse)
async def get_incident(
    incident_id: int, db: DBDep, current_user: CurrentUser
) -> IncidentResponse:
    obj = await incident_crud.get(db, incident_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found")
    return IncidentResponse.model_validate(obj)


@router.put("/incidents/{incident_id}", response_model=IncidentResponse)
async def update_incident(
    incident_id: int, data: IncidentUpdate, db: DBDep, current_user: CurrentUser
) -> IncidentResponse:
    obj = await incident_crud.get(db, incident_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found")
    obj = await incident_crud.update(db, obj, data, user_id=current_user.id)
    await db.commit()
    return IncidentResponse.model_validate(obj)


@router.post("/incidents/{incident_id}/investigate", response_model=IncidentResponse)
async def start_investigation(
    incident_id: int,
    data: IncidentInvestigateRequest,
    db: DBDep,
    current_user: CurrentUser,
) -> IncidentResponse:
    obj = await incident_crud.get(db, incident_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found")
    if obj.status == IncidentStatus.CLOSED:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Cannot investigate a closed incident",
        )
    obj = await incident_crud.start_investigation(db, obj, data, user_id=current_user.id)
    await db.commit()
    return IncidentResponse.model_validate(obj)


# ===========================================================================
# RISK ASSESSMENTS
# ===========================================================================
@router.get("/risk-assessments", response_model=list[RiskAssessmentResponse])
async def list_risk_assessments(
    db: DBDep,
    current_user: CurrentUser,
    risk_level: Optional[RiskLevel] = None,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[RiskAssessmentResponse]:
    _, rows = await risk_crud.list(db, risk_level=risk_level, offset=offset, limit=limit)
    return [RiskAssessmentResponse.model_validate(r) for r in rows]


@router.post("/risk-assessments", response_model=RiskAssessmentResponse, status_code=status.HTTP_201_CREATED)
async def create_risk_assessment(
    data: RiskAssessmentCreate, db: DBDep, current_user: CurrentUser
) -> RiskAssessmentResponse:
    obj = await risk_crud.create(db, data, user_id=current_user.id)
    await db.commit()
    return RiskAssessmentResponse.model_validate(obj)


class _RiskAssessmentUpdatePayload(BaseModel):
    """Inline update payload for risk assessments."""
    title: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    likelihood: Optional[int] = Field(None, ge=1, le=5)
    consequence: Optional[int] = Field(None, ge=1, le=5)
    control_measures: Optional[str] = None
    assessor_id: Optional[int] = None
    assessment_date: Optional[datetime] = None
    review_date: Optional[datetime] = None
    is_active: Optional[bool] = None


@router.put("/risk-assessments/{assessment_id}", response_model=RiskAssessmentResponse)
async def update_risk_assessment(
    assessment_id: int,
    data: _RiskAssessmentUpdatePayload,
    db: DBDep,
    current_user: CurrentUser,
) -> RiskAssessmentResponse:
    result = await db.execute(
        select(RiskAssessment).where(RiskAssessment.id == assessment_id)
    )
    obj = result.scalar_one_or_none()
    if not obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Risk assessment not found",
        )
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(obj, field, value)
    if "likelihood" in update_data or "consequence" in update_data:
        obj.risk_score = obj.likelihood * obj.consequence
    obj.updated_at = datetime.utcnow()
    await db.commit()
    await db.refresh(obj)
    return RiskAssessmentResponse.model_validate(obj)


# ===========================================================================
# SAFETY INSPECTIONS
# ===========================================================================
@router.get("/inspections", response_model=list[SafetyInspectionResponse])
async def list_safety_inspections(
    db: DBDep,
    current_user: CurrentUser,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[SafetyInspectionResponse]:
    _, rows = await safety_inspection_crud.list(db, offset=offset, limit=limit)
    return [SafetyInspectionResponse.model_validate(r) for r in rows]


# ===========================================================================
# DASHBOARD
# ===========================================================================
@router.get("/dashboard", response_model=HSEDashboard)
async def hse_dashboard(db: DBDep, current_user: CurrentUser) -> HSEDashboard:
    stats = await incident_crud.dashboard_stats(db)
    return HSEDashboard(**stats)
