"""
HSE Module - Pydantic v2 Schemas
TOP WorX ERP System
"""
from __future__ import annotations

from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models.hse import (
    IncidentSeverity,
    IncidentStatus,
    IncidentType,
    RiskLevel,
    SafetyInspectionStatus,
)

_ro = ConfigDict(from_attributes=True)


# ===========================================================================
# HSEIncident
# ===========================================================================
class IncidentBase(BaseModel):
    type: IncidentType
    severity: IncidentSeverity = IncidentSeverity.LOW
    location: Optional[str] = None
    description: str = Field(..., min_length=1)
    incident_date: Optional[date] = None


class IncidentCreate(IncidentBase):
    pass


class IncidentUpdate(BaseModel):
    type: Optional[IncidentType] = None
    severity: Optional[IncidentSeverity] = None
    location: Optional[str] = None
    description: Optional[str] = None
    status: Optional[IncidentStatus] = None
    incident_date: Optional[date] = None
    investigation_notes: Optional[str] = None
    is_active: Optional[bool] = None


class IncidentInvestigateRequest(BaseModel):
    investigation_notes: Optional[str] = None
    investigator_id: Optional[int] = None


class IncidentResponse(IncidentBase):
    model_config = _ro
    id: int
    reporter_id: Optional[int] = None
    status: IncidentStatus
    investigation_notes: Optional[str] = None
    investigator_id: Optional[int] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    created_by: Optional[int] = None


# ===========================================================================
# RiskAssessment
# ===========================================================================
class RiskAssessmentBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=300)
    description: Optional[str] = None
    location: Optional[str] = None
    risk_level: RiskLevel = RiskLevel.MEDIUM
    likelihood: Optional[int] = Field(None, ge=1, le=5)
    impact: Optional[int] = Field(None, ge=1, le=5)
    control_measures: Optional[str] = None
    assessor_id: Optional[int] = None
    assessment_date: Optional[date] = None
    review_date: Optional[date] = None


class RiskAssessmentCreate(RiskAssessmentBase):
    pass


class RiskAssessmentUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=300)
    description: Optional[str] = None
    location: Optional[str] = None
    risk_level: Optional[RiskLevel] = None
    likelihood: Optional[int] = Field(None, ge=1, le=5)
    impact: Optional[int] = Field(None, ge=1, le=5)
    control_measures: Optional[str] = None
    assessor_id: Optional[int] = None
    assessment_date: Optional[date] = None
    review_date: Optional[date] = None
    is_active: Optional[bool] = None


class RiskAssessmentResponse(RiskAssessmentBase):
    model_config = _ro
    id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    created_by: Optional[int] = None


# ===========================================================================
# SafetyInspection
# ===========================================================================
class SafetyInspectionResponse(BaseModel):
    model_config = _ro
    id: int
    title: str
    location: Optional[str] = None
    status: SafetyInspectionStatus
    inspector_id: Optional[int] = None
    scheduled_date: Optional[date] = None
    completed_date: Optional[date] = None
    findings: Optional[str] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    created_by: Optional[int] = None


# ===========================================================================
# Dashboard
# ===========================================================================
class HSEDashboard(BaseModel):
    total_incidents: int
    open_incidents: int
    critical_incidents: int
    total_risk_assessments: int
    high_risk_count: int
    total_inspections: int
    pending_inspections: int
