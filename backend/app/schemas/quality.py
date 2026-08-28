"""
Quality Module - Pydantic v2 Schemas
TOP WorX ERP System

Pattern: Pydantic v2 (ConfigDict, model_validate), _ro = ConfigDict(from_attributes=True)
"""
from __future__ import annotations

from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models.quality import (
    AuditStatus,
    InspectionResult,
    InspectionStatus,
    NonConformanceStatus,
    SeverityLevel,
)

_ro = ConfigDict(from_attributes=True)


# ===========================================================================
# QualityInspection
# ===========================================================================
class InspectionBase(BaseModel):
    type: str = Field(..., min_length=1, max_length=100)
    status: InspectionStatus = InspectionStatus.SCHEDULED
    inspector_id: Optional[int] = None
    product_id: Optional[int] = None
    batch_number: Optional[str] = None
    check_date: Optional[date] = None
    result: InspectionResult = InspectionResult.PENDING
    notes: Optional[str] = None
    severity_level: Optional[SeverityLevel] = None


class InspectionCreate(InspectionBase):
    pass


class InspectionUpdate(BaseModel):
    type: Optional[str] = Field(None, min_length=1, max_length=100)
    status: Optional[InspectionStatus] = None
    inspector_id: Optional[int] = None
    product_id: Optional[int] = None
    batch_number: Optional[str] = None
    check_date: Optional[date] = None
    result: Optional[InspectionResult] = None
    notes: Optional[str] = None
    severity_level: Optional[SeverityLevel] = None
    is_active: Optional[bool] = None


class InspectionResponse(InspectionBase):
    model_config = _ro
    id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    created_by: Optional[int] = None


# ===========================================================================
# QualityAudit
# ===========================================================================
class AuditBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    audit_type: str = Field(..., min_length=1, max_length=100)
    status: AuditStatus = AuditStatus.PLANNED
    auditor_id: Optional[int] = None
    scheduled_date: Optional[date] = None
    completed_date: Optional[date] = None
    findings: Optional[str] = None


class AuditCreate(AuditBase):
    pass


class AuditUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    audit_type: Optional[str] = None
    status: Optional[AuditStatus] = None
    auditor_id: Optional[int] = None
    scheduled_date: Optional[date] = None
    completed_date: Optional[date] = None
    findings: Optional[str] = None
    is_active: Optional[bool] = None


class AuditResponse(AuditBase):
    model_config = _ro
    id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    created_by: Optional[int] = None


# ===========================================================================
# QualityStandard
# ===========================================================================
class StandardResponse(BaseModel):
    model_config = _ro
    id: int
    code: str
    name: str
    description: Optional[str] = None
    version: Optional[str] = None
    effective_date: Optional[date] = None
    is_active: bool
    created_at: datetime


# ===========================================================================
# NonConformance
# ===========================================================================
class NonConformanceBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=300)
    description: Optional[str] = None
    status: NonConformanceStatus = NonConformanceStatus.OPEN
    severity_level: SeverityLevel = SeverityLevel.MEDIUM
    inspection_id: Optional[int] = None
    product_id: Optional[int] = None


class NonConformanceCreate(NonConformanceBase):
    pass


class NonConformanceResolve(BaseModel):
    resolution_notes: str = Field(..., min_length=1)


class NonConformanceResponse(NonConformanceBase):
    model_config = _ro
    id: int
    resolution_notes: Optional[str] = None
    resolved_by: Optional[int] = None
    resolved_at: Optional[datetime] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    created_by: Optional[int] = None
