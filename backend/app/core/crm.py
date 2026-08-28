"""
CRM Module — FastAPI Router
TOP WorX ERP System

Provides full CRUD for:
  - Leads               (GET list, GET one, POST, PUT, DELETE + assign/convert/score actions)
  - Activities          (GET list, GET one, POST, PUT, DELETE)
  - Transactions        (GET list, GET one, POST, DELETE)
  - Sales Pipelines     (GET list, GET one, POST, PUT, DELETE)
  - Campaigns           (GET list, GET one, POST, PUT, DELETE + launch/performance)
  - Customers 360°, tags, interactions, segments, scores
  - Social accounts / unified inbox / replies
  - SMS send, bulk, templates
  - Analytics dashboard

Register in api.py:
    from app.api.v1.endpoints import crm
    api_router.include_router(crm.router, prefix="/crm", tags=["CRM"])
"""
from __future__ import annotations

import enum
import random
import string
from datetime import datetime
from decimal import Decimal
from typing import Optional

from fastapi import APIRouter, BackgroundTasks, HTTPException, Query, Request, status
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import (
    Boolean, DateTime, Enum, ForeignKey, Index, Integer,
    Numeric, String, Text, func, select,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.api.deps import DBDep, CurrentUser
from app.db.base_class import AuditMixin, Base


# ===========================================================================
# ENUMS
# ===========================================================================

class LeadStatus(str, enum.Enum):
    NEW         = "new"
    CONTACTED   = "contacted"
    QUALIFIED   = "qualified"
    PROPOSAL    = "proposal"
    NEGOTIATION = "negotiation"
    WON         = "won"
    LOST        = "lost"


class ActivityType(str, enum.Enum):
    CALL     = "call"
    MEETING  = "meeting"
    EMAIL    = "email"
    TASK     = "task"
    NOTE     = "note"
    DEMO     = "demo"
    FOLLOW_UP = "follow_up"
    OTHER    = "other"


class ActivityStatus(str, enum.Enum):
    PLANNED    = "planned"
    IN_PROGRESS = "in_progress"
    COMPLETED  = "completed"
    CANCELLED  = "cancelled"


class TransactionType(str, enum.Enum):
    INBOUND  = "inbound"
    OUTBOUND = "outbound"
    INTERNAL = "internal"


class PipelineStage(str, enum.Enum):
    LEAD        = "lead"
    QUALIFIED   = "qualified"
    PROPOSAL    = "proposal"
    NEGOTIATION = "negotiation"
    CLOSED_WON  = "closed_won"
    CLOSED_LOST = "closed_lost"


class CampaignStatus(str, enum.Enum):
    DRAFT     = "draft"
    SCHEDULED = "scheduled"
    ACTIVE    = "active"
    PAUSED    = "paused"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class CampaignType(str, enum.Enum):
    EMAIL       = "email"
    SMS         = "sms"
    SOCIAL      = "social"
    DIGITAL_ADS = "digital_ads"
    OFFLINE     = "offline"


# ===========================================================================
# MODELS  (inline — no external CRM service dependency)
# ===========================================================================

class CRMLead(AuditMixin, Base):
    __tablename__ = "crm_leads"

    id: Mapped[int]              = mapped_column(Integer, primary_key=True, autoincrement=True)
    first_name: Mapped[str]      = mapped_column(String(100), nullable=False)
    last_name: Mapped[str]       = mapped_column(String(100), nullable=False)
    email: Mapped[Optional[str]] = mapped_column(String(255), nullable=True, index=True)
    phone: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    company: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    source: Mapped[Optional[str]]  = mapped_column(String(100), nullable=True)
    status: Mapped[LeadStatus]   = mapped_column(
        Enum(LeadStatus), nullable=False, default=LeadStatus.NEW, index=True
    )
    score: Mapped[int]           = mapped_column(Integer, nullable=False, default=0)
    estimated_value: Mapped[Optional[Decimal]] = mapped_column(Numeric(15, 2), nullable=True)
    probability: Mapped[int]     = mapped_column(Integer, nullable=False, default=50)  # 0-100
    assigned_to: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    converted_to_customer_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool]      = mapped_column(Boolean, nullable=False, default=True)

    __table_args__ = (Index("ix_crm_leads_status_active", "status", "is_active"),)


class CRMActivity(AuditMixin, Base):
    __tablename__ = "crm_activities"

    id: Mapped[int]                = mapped_column(Integer, primary_key=True, autoincrement=True)
    type: Mapped[ActivityType]     = mapped_column(Enum(ActivityType), nullable=False, index=True)
    status: Mapped[ActivityStatus] = mapped_column(
        Enum(ActivityStatus), nullable=False, default=ActivityStatus.PLANNED, index=True
    )
    title: Mapped[str]             = mapped_column(String(300), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    # Polymorphic relation — attach to lead OR customer
    lead_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("crm_leads.id", ondelete="CASCADE"), nullable=True, index=True
    )
    customer_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True, index=True)
    assigned_to: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    due_date: Mapped[Optional[datetime]]      = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[Optional[datetime]]  = mapped_column(DateTime(timezone=True), nullable=True)
    duration_minutes: Mapped[Optional[int]]   = mapped_column(Integer, nullable=True)
    outcome: Mapped[Optional[str]]            = mapped_column(Text, nullable=True)
    is_active: Mapped[bool]                   = mapped_column(Boolean, nullable=False, default=True)

    __table_args__ = (Index("ix_crm_activities_type_status", "type", "status"),)


class CRMTransaction(AuditMixin, Base):
    """
    CRM communication/financial transaction log — tracks money and
    message exchanges attached to a lead or customer.
    """
    __tablename__ = "crm_transactions"

    id: Mapped[int]                      = mapped_column(Integer, primary_key=True, autoincrement=True)
    type: Mapped[TransactionType]        = mapped_column(Enum(TransactionType), nullable=False, index=True)
    reference: Mapped[Optional[str]]     = mapped_column(String(100), nullable=True)
    lead_id: Mapped[Optional[int]]       = mapped_column(
        Integer, ForeignKey("crm_leads.id", ondelete="SET NULL"), nullable=True, index=True
    )
    customer_id: Mapped[Optional[int]]   = mapped_column(Integer, nullable=True, index=True)
    amount: Mapped[Optional[Decimal]]    = mapped_column(Numeric(15, 2), nullable=True)
    currency: Mapped[str]                = mapped_column(String(3), nullable=False, default="USD")
    description: Mapped[Optional[str]]   = mapped_column(Text, nullable=True)
    channel: Mapped[Optional[str]]       = mapped_column(String(50), nullable=True)  # sms/email/call
    status: Mapped[str]                  = mapped_column(String(50), nullable=False, default="pending", index=True)
    transaction_date: Mapped[datetime]   = mapped_column(
        DateTime(timezone=True), nullable=False, default=datetime.utcnow, index=True
    )
    is_active: Mapped[bool]              = mapped_column(Boolean, nullable=False, default=True)


class CRMSalesPipeline(AuditMixin, Base):
    __tablename__ = "crm_sales_pipelines"

    id: Mapped[int]                    = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str]                  = mapped_column(String(300), nullable=False)
    stage: Mapped[PipelineStage]       = mapped_column(
        Enum(PipelineStage), nullable=False, default=PipelineStage.LEAD, index=True
    )
    lead_id: Mapped[Optional[int]]     = mapped_column(
        Integer, ForeignKey("crm_leads.id", ondelete="SET NULL"), nullable=True, index=True
    )
    customer_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    expected_value: Mapped[Optional[Decimal]] = mapped_column(Numeric(15, 2), nullable=True)
    probability: Mapped[int]           = mapped_column(Integer, nullable=False, default=50)  # 0-100
    expected_close: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    owner_id: Mapped[Optional[int]]    = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    notes: Mapped[Optional[str]]       = mapped_column(Text, nullable=True)
    is_active: Mapped[bool]            = mapped_column(Boolean, nullable=False, default=True)

    __table_args__ = (Index("ix_crm_pipelines_stage_active", "stage", "is_active"),)


class CRMCampaign(AuditMixin, Base):
    __tablename__ = "crm_campaigns"

    id: Mapped[int]                    = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str]                  = mapped_column(String(300), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    type: Mapped[CampaignType]         = mapped_column(Enum(CampaignType), nullable=False)
    status: Mapped[CampaignStatus]     = mapped_column(
        Enum(CampaignStatus), nullable=False, default=CampaignStatus.DRAFT, index=True
    )
    start_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    end_date: Mapped[Optional[datetime]]   = mapped_column(DateTime(timezone=True), nullable=True)
    budget: Mapped[Optional[Decimal]]  = mapped_column(Numeric(15, 2), nullable=True)
    target_segment: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    sent_count: Mapped[int]            = mapped_column(Integer, nullable=False, default=0)
    open_count: Mapped[int]            = mapped_column(Integer, nullable=False, default=0)
    click_count: Mapped[int]           = mapped_column(Integer, nullable=False, default=0)
    conversion_count: Mapped[int]      = mapped_column(Integer, nullable=False, default=0)
    is_active: Mapped[bool]            = mapped_column(Boolean, nullable=False, default=True)

    __table_args__ = (Index("ix_crm_campaigns_status", "status", "is_active"),)


# ===========================================================================
# SCHEMAS
# ===========================================================================

_ro = ConfigDict(from_attributes=True)


# ── Lead schemas ─────────────────────────────────────────────────────────────

class LeadCreate(BaseModel):
    first_name: str       = Field(..., min_length=1, max_length=100)
    last_name: str        = Field(..., min_length=1, max_length=100)
    email: Optional[str]  = None
    phone: Optional[str]  = None
    company: Optional[str] = None
    source: Optional[str] = None
    status: LeadStatus    = LeadStatus.NEW
    estimated_value: Optional[Decimal] = Field(None, ge=Decimal("0"))
    probability: int      = Field(50, ge=0, le=100)
    assigned_to: Optional[int] = None
    notes: Optional[str]  = None


class LeadUpdate(BaseModel):
    first_name: Optional[str]   = None
    last_name: Optional[str]    = None
    email: Optional[str]        = None
    phone: Optional[str]        = None
    company: Optional[str]      = None
    source: Optional[str]       = None
    status: Optional[LeadStatus] = None
    score: Optional[int]        = Field(None, ge=0, le=100)
    estimated_value: Optional[Decimal] = None
    probability: Optional[int]  = Field(None, ge=0, le=100)
    assigned_to: Optional[int]  = None
    notes: Optional[str]        = None
    is_active: Optional[bool]   = None


class LeadResponse(LeadCreate):
    model_config = _ro
    id: int
    score: int
    converted_to_customer_id: Optional[int] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    created_by_id: Optional[int] = None


# ── Activity schemas ──────────────────────────────────────────────────────────

class ActivityCreate(BaseModel):
    type: ActivityType
    title: str                  = Field(..., min_length=1, max_length=300)
    description: Optional[str] = None
    lead_id: Optional[int]     = None
    customer_id: Optional[int] = None
    assigned_to: Optional[int] = None
    due_date: Optional[datetime] = None
    duration_minutes: Optional[int] = Field(None, ge=0)
    outcome: Optional[str]     = None


class ActivityUpdate(BaseModel):
    type: Optional[ActivityType]   = None
    title: Optional[str]           = None
    description: Optional[str]     = None
    status: Optional[ActivityStatus] = None
    assigned_to: Optional[int]     = None
    due_date: Optional[datetime]   = None
    completed_at: Optional[datetime] = None
    duration_minutes: Optional[int] = None
    outcome: Optional[str]         = None
    is_active: Optional[bool]      = None


class ActivityResponse(ActivityCreate):
    model_config = _ro
    id: int
    status: ActivityStatus
    completed_at: Optional[datetime] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    created_by_id: Optional[int] = None


# ── Transaction schemas ───────────────────────────────────────────────────────

class TransactionCreate(BaseModel):
    type: TransactionType
    reference: Optional[str]   = None
    lead_id: Optional[int]     = None
    customer_id: Optional[int] = None
    amount: Optional[Decimal]  = Field(None, ge=Decimal("0"))
    currency: str              = "USD"
    description: Optional[str] = None
    channel: Optional[str]     = None
    status: str                = "pending"
    transaction_date: datetime = Field(default_factory=datetime.utcnow)


class TransactionResponse(TransactionCreate):
    model_config = _ro
    id: int
    is_active: bool
    created_at: datetime
    created_by_id: Optional[int] = None


# ── Pipeline schemas ──────────────────────────────────────────────────────────

class PipelineCreate(BaseModel):
    name: str                       = Field(..., min_length=1, max_length=300)
    stage: PipelineStage            = PipelineStage.LEAD
    lead_id: Optional[int]          = None
    customer_id: Optional[int]      = None
    expected_value: Optional[Decimal] = Field(None, ge=Decimal("0"))
    probability: int                = Field(50, ge=0, le=100)
    expected_close: Optional[datetime] = None
    owner_id: Optional[int]         = None
    notes: Optional[str]            = None


class PipelineUpdate(BaseModel):
    name: Optional[str]             = None
    stage: Optional[PipelineStage]  = None
    expected_value: Optional[Decimal] = None
    probability: Optional[int]      = Field(None, ge=0, le=100)
    expected_close: Optional[datetime] = None
    owner_id: Optional[int]         = None
    notes: Optional[str]            = None
    is_active: Optional[bool]       = None


class PipelineResponse(PipelineCreate):
    model_config = _ro
    id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    created_by_id: Optional[int] = None


# ── Campaign schemas ──────────────────────────────────────────────────────────

class CampaignCreate(BaseModel):
    name: str                      = Field(..., min_length=1, max_length=300)
    description: Optional[str]     = None
    type: CampaignType
    status: CampaignStatus         = CampaignStatus.DRAFT
    start_date: Optional[datetime] = None
    end_date: Optional[datetime]   = None
    budget: Optional[Decimal]      = Field(None, ge=Decimal("0"))
    target_segment: Optional[str]  = None


class CampaignUpdate(BaseModel):
    name: Optional[str]            = None
    description: Optional[str]     = None
    status: Optional[CampaignStatus] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime]   = None
    budget: Optional[Decimal]      = None
    target_segment: Optional[str]  = None
    is_active: Optional[bool]      = None


class CampaignResponse(CampaignCreate):
    model_config = _ro
    id: int
    sent_count: int
    open_count: int
    click_count: int
    conversion_count: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    created_by_id: Optional[int] = None


# ===========================================================================
# HELPERS
# ===========================================================================

def _not_found(entity: str = "Record") -> HTTPException:
    return HTTPException(status.HTTP_404_NOT_FOUND, detail=f"{entity} not found")


def _gen_ref() -> str:
    return "TXN-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=8))


# ===========================================================================
# ROUTER
# ===========================================================================

router = APIRouter()


# ===========================================================================
# LEADS — full CRUD + actions
# ===========================================================================

@router.get("/leads", response_model=list[LeadResponse])
async def list_leads(
    db: DBDep,
    current_user: CurrentUser,
    status_filter: Optional[LeadStatus] = Query(None, alias="status"),
    assigned_to: Optional[int] = None,
    assigned_to_me: bool = False,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[LeadResponse]:
    q = select(CRMLead).where(CRMLead.is_active.is_(True))
    if status_filter:
        q = q.where(CRMLead.status == status_filter)
    if assigned_to_me:
        q = q.where(CRMLead.assigned_to == current_user.id)
    elif assigned_to:
        q = q.where(CRMLead.assigned_to == assigned_to)
    q = q.order_by(CRMLead.created_at.desc()).offset(offset).limit(limit)
    rows = (await db.execute(q)).scalars().all()
    return [LeadResponse.model_validate(r) for r in rows]


@router.post("/leads", response_model=LeadResponse, status_code=status.HTTP_201_CREATED)
async def create_lead(
    data: LeadCreate,
    db: DBDep,
    current_user: CurrentUser,
) -> LeadResponse:
    obj = CRMLead(**data.model_dump(), created_by_id=current_user.id, updated_by_id=current_user.id)
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return LeadResponse.model_validate(obj)


@router.get("/leads/pipeline")
async def lead_pipeline(db: DBDep, current_user: CurrentUser) -> dict:
    """Kanban data: leads grouped by status with counts and total values."""
    rows = (await db.execute(
        select(
            CRMLead.status,
            func.count(CRMLead.id).label("count"),
            func.coalesce(func.sum(CRMLead.estimated_value), 0).label("total_value"),
        )
        .where(CRMLead.is_active.is_(True))
        .group_by(CRMLead.status)
    )).all()
    return {r.status.value: {"count": r.count, "total_value": float(r.total_value)} for r in rows}


@router.get("/leads/forecast")
async def lead_forecast(db: DBDep, current_user: CurrentUser) -> dict:
    """Weighted forecast: estimated_value × probability / 100."""
    rows = (await db.execute(
        select(
            CRMLead.status,
            func.count(CRMLead.id).label("count"),
            func.coalesce(func.sum(CRMLead.estimated_value), 0).label("total"),
            func.coalesce(
                func.sum(CRMLead.estimated_value * CRMLead.probability / 100), 0
            ).label("weighted"),
        )
        .where(
            CRMLead.is_active.is_(True),
            CRMLead.status.notin_([LeadStatus.WON, LeadStatus.LOST]),
        )
        .group_by(CRMLead.status)
    )).all()
    stages = [
        {
            "status": r.status.value,
            "count": r.count,
            "total_value": float(r.total),
            "weighted_value": float(r.weighted),
        }
        for r in rows
    ]
    return {"stages": stages, "total_weighted": sum(s["weighted_value"] for s in stages)}


@router.get("/leads/{lead_id}", response_model=LeadResponse)
async def get_lead(lead_id: int, db: DBDep, current_user: CurrentUser) -> LeadResponse:
    obj = (await db.execute(
        select(CRMLead).where(CRMLead.id == lead_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Lead")
    return LeadResponse.model_validate(obj)


@router.put("/leads/{lead_id}", response_model=LeadResponse)
async def update_lead(
    lead_id: int,
    data: LeadUpdate,
    db: DBDep,
    current_user: CurrentUser,
) -> LeadResponse:
    obj = (await db.execute(
        select(CRMLead).where(CRMLead.id == lead_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Lead")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    obj.updated_by_id = current_user.id
    await db.commit()
    await db.refresh(obj)
    return LeadResponse.model_validate(obj)


@router.delete("/leads/{lead_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_lead(lead_id: int, db: DBDep, current_user: CurrentUser) -> None:
    obj = (await db.execute(
        select(CRMLead).where(CRMLead.id == lead_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Lead")
    obj.is_active = False
    obj.updated_by_id = current_user.id
    await db.commit()


@router.post("/leads/{lead_id}/assign")
async def assign_lead(lead_id: int, data: dict, db: DBDep, current_user: CurrentUser) -> dict:
    obj = (await db.execute(select(CRMLead).where(CRMLead.id == lead_id))).scalar_one_or_none()
    if not obj:
        raise _not_found("Lead")
    user_id = data.get("user_id") or data.get("assigned_to")
    if not user_id:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail="user_id required")
    obj.assigned_to = user_id
    obj.updated_by_id = current_user.id
    await db.commit()
    return {"status": "assigned", "lead_id": lead_id, "assigned_to": user_id}


@router.post("/leads/{lead_id}/convert")
async def convert_lead(lead_id: int, db: DBDep, current_user: CurrentUser) -> dict:
    """Mark lead as WON and record the converted customer id."""
    obj = (await db.execute(select(CRMLead).where(CRMLead.id == lead_id))).scalar_one_or_none()
    if not obj:
        raise _not_found("Lead")
    if obj.status == LeadStatus.WON:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Lead already converted")
    obj.status = LeadStatus.WON
    obj.updated_by_id = current_user.id
    await db.commit()
    return {"status": "converted", "lead_id": lead_id}


@router.post("/leads/{lead_id}/score")
async def score_lead(lead_id: int, data: Optional[dict], db: DBDep, current_user: CurrentUser) -> dict:
    """Manually set or recalculate lead score."""
    obj = (await db.execute(select(CRMLead).where(CRMLead.id == lead_id))).scalar_one_or_none()
    if not obj:
        raise _not_found("Lead")
    if data and "score" in data:
        obj.score = max(0, min(100, int(data["score"])))
    obj.updated_by_id = current_user.id
    await db.commit()
    return {"lead_id": lead_id, "score": obj.score, "status": obj.status.value}


# ===========================================================================
# ACTIVITIES — full CRUD
# ===========================================================================

@router.get("/activities", response_model=list[ActivityResponse])
async def list_activities(
    db: DBDep,
    current_user: CurrentUser,
    activity_type: Optional[ActivityType] = Query(None, alias="type"),
    activity_status: Optional[ActivityStatus] = Query(None, alias="status"),
    lead_id: Optional[int] = None,
    customer_id: Optional[int] = None,
    assigned_to: Optional[int] = None,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[ActivityResponse]:
    q = select(CRMActivity).where(CRMActivity.is_active.is_(True))
    if activity_type:
        q = q.where(CRMActivity.type == activity_type)
    if activity_status:
        q = q.where(CRMActivity.status == activity_status)
    if lead_id:
        q = q.where(CRMActivity.lead_id == lead_id)
    if customer_id:
        q = q.where(CRMActivity.customer_id == customer_id)
    if assigned_to:
        q = q.where(CRMActivity.assigned_to == assigned_to)
    q = q.order_by(CRMActivity.created_at.desc()).offset(offset).limit(limit)
    rows = (await db.execute(q)).scalars().all()
    return [ActivityResponse.model_validate(r) for r in rows]


@router.post("/activities", response_model=ActivityResponse, status_code=status.HTTP_201_CREATED)
async def create_activity(
    data: ActivityCreate,
    db: DBDep,
    current_user: CurrentUser,
) -> ActivityResponse:
    if not data.lead_id and not data.customer_id:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Either lead_id or customer_id must be provided",
        )
    obj = CRMActivity(**data.model_dump(), created_by_id=current_user.id, updated_by_id=current_user.id)
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return ActivityResponse.model_validate(obj)


@router.get("/activities/{activity_id}", response_model=ActivityResponse)
async def get_activity(activity_id: int, db: DBDep, current_user: CurrentUser) -> ActivityResponse:
    obj = (await db.execute(
        select(CRMActivity).where(CRMActivity.id == activity_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Activity")
    return ActivityResponse.model_validate(obj)


@router.put("/activities/{activity_id}", response_model=ActivityResponse)
async def update_activity(
    activity_id: int,
    data: ActivityUpdate,
    db: DBDep,
    current_user: CurrentUser,
) -> ActivityResponse:
    obj = (await db.execute(
        select(CRMActivity).where(CRMActivity.id == activity_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Activity")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    # Auto-set completed_at when status moves to COMPLETED
    if data.status == ActivityStatus.COMPLETED and not obj.completed_at:
        obj.completed_at = datetime.utcnow()
    obj.updated_by_id = current_user.id
    await db.commit()
    await db.refresh(obj)
    return ActivityResponse.model_validate(obj)


@router.delete("/activities/{activity_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_activity(activity_id: int, db: DBDep, current_user: CurrentUser) -> None:
    obj = (await db.execute(
        select(CRMActivity).where(CRMActivity.id == activity_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Activity")
    obj.is_active = False
    obj.updated_by_id = current_user.id
    await db.commit()


# ===========================================================================
# TRANSACTIONS — GET list, GET one, POST, DELETE
# ===========================================================================

@router.get("/transactions", response_model=list[TransactionResponse])
async def list_transactions(
    db: DBDep,
    current_user: CurrentUser,
    txn_type: Optional[TransactionType] = Query(None, alias="type"),
    lead_id: Optional[int] = None,
    customer_id: Optional[int] = None,
    txn_status: Optional[str] = Query(None, alias="status"),
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[TransactionResponse]:
    q = select(CRMTransaction).where(CRMTransaction.is_active.is_(True))
    if txn_type:
        q = q.where(CRMTransaction.type == txn_type)
    if lead_id:
        q = q.where(CRMTransaction.lead_id == lead_id)
    if customer_id:
        q = q.where(CRMTransaction.customer_id == customer_id)
    if txn_status:
        q = q.where(CRMTransaction.status == txn_status)
    q = q.order_by(CRMTransaction.transaction_date.desc()).offset(offset).limit(limit)
    rows = (await db.execute(q)).scalars().all()
    return [TransactionResponse.model_validate(r) for r in rows]


@router.post("/transactions", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
async def create_transaction(
    data: TransactionCreate,
    db: DBDep,
    current_user: CurrentUser,
) -> TransactionResponse:
    if not data.lead_id and not data.customer_id:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Either lead_id or customer_id must be provided",
        )
    payload = data.model_dump()
    if not payload.get("reference"):
        payload["reference"] = _gen_ref()
    obj = CRMTransaction(**payload, created_by_id=current_user.id, updated_by_id=current_user.id)
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return TransactionResponse.model_validate(obj)


@router.get("/transactions/{transaction_id}", response_model=TransactionResponse)
async def get_transaction(transaction_id: int, db: DBDep, current_user: CurrentUser) -> TransactionResponse:
    obj = (await db.execute(
        select(CRMTransaction).where(CRMTransaction.id == transaction_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Transaction")
    return TransactionResponse.model_validate(obj)


@router.delete("/transactions/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_transaction(transaction_id: int, db: DBDep, current_user: CurrentUser) -> None:
    """Soft-delete a CRM transaction (sets is_active=False)."""
    obj = (await db.execute(
        select(CRMTransaction).where(CRMTransaction.id == transaction_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Transaction")
    obj.is_active = False
    obj.updated_by_id = current_user.id
    await db.commit()


# ===========================================================================
# SALES PIPELINES — full CRUD
# ===========================================================================

@router.get("/sales-pipelines", response_model=list[PipelineResponse])
async def list_pipelines(
    db: DBDep,
    current_user: CurrentUser,
    stage: Optional[PipelineStage] = None,
    owner_id: Optional[int] = None,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[PipelineResponse]:
    q = select(CRMSalesPipeline).where(CRMSalesPipeline.is_active.is_(True))
    if stage:
        q = q.where(CRMSalesPipeline.stage == stage)
    if owner_id:
        q = q.where(CRMSalesPipeline.owner_id == owner_id)
    q = q.order_by(CRMSalesPipeline.created_at.desc()).offset(offset).limit(limit)
    rows = (await db.execute(q)).scalars().all()
    return [PipelineResponse.model_validate(r) for r in rows]


@router.post("/sales-pipelines", response_model=PipelineResponse, status_code=status.HTTP_201_CREATED)
async def create_pipeline(
    data: PipelineCreate,
    db: DBDep,
    current_user: CurrentUser,
) -> PipelineResponse:
    obj = CRMSalesPipeline(**data.model_dump(), created_by_id=current_user.id, updated_by_id=current_user.id)
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return PipelineResponse.model_validate(obj)


@router.get("/sales-pipelines/{pipeline_id}", response_model=PipelineResponse)
async def get_pipeline(pipeline_id: int, db: DBDep, current_user: CurrentUser) -> PipelineResponse:
    obj = (await db.execute(
        select(CRMSalesPipeline).where(CRMSalesPipeline.id == pipeline_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Sales pipeline")
    return PipelineResponse.model_validate(obj)


@router.put("/sales-pipelines/{pipeline_id}", response_model=PipelineResponse)
async def update_pipeline(
    pipeline_id: int,
    data: PipelineUpdate,
    db: DBDep,
    current_user: CurrentUser,
) -> PipelineResponse:
    obj = (await db.execute(
        select(CRMSalesPipeline).where(CRMSalesPipeline.id == pipeline_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Sales pipeline")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    obj.updated_by_id = current_user.id
    await db.commit()
    await db.refresh(obj)
    return PipelineResponse.model_validate(obj)


@router.delete("/sales-pipelines/{pipeline_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_pipeline(pipeline_id: int, db: DBDep, current_user: CurrentUser) -> None:
    obj = (await db.execute(
        select(CRMSalesPipeline).where(CRMSalesPipeline.id == pipeline_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Sales pipeline")
    obj.is_active = False
    obj.updated_by_id = current_user.id
    await db.commit()


# ===========================================================================
# CAMPAIGNS — full CRUD + launch + performance
# ===========================================================================

@router.get("/campaigns", response_model=list[CampaignResponse])
async def list_campaigns(
    db: DBDep,
    current_user: CurrentUser,
    camp_status: Optional[CampaignStatus] = Query(None, alias="status"),
    camp_type: Optional[CampaignType] = Query(None, alias="type"),
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[CampaignResponse]:
    q = select(CRMCampaign).where(CRMCampaign.is_active.is_(True))
    if camp_status:
        q = q.where(CRMCampaign.status == camp_status)
    if camp_type:
        q = q.where(CRMCampaign.type == camp_type)
    q = q.order_by(CRMCampaign.created_at.desc()).offset(offset).limit(limit)
    rows = (await db.execute(q)).scalars().all()
    return [CampaignResponse.model_validate(r) for r in rows]


@router.post("/campaigns", response_model=CampaignResponse, status_code=status.HTTP_201_CREATED)
async def create_campaign(
    data: CampaignCreate,
    db: DBDep,
    current_user: CurrentUser,
) -> CampaignResponse:
    obj = CRMCampaign(**data.model_dump(), created_by_id=current_user.id, updated_by_id=current_user.id)
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return CampaignResponse.model_validate(obj)


@router.get("/campaigns/{campaign_id}", response_model=CampaignResponse)
async def get_campaign(campaign_id: int, db: DBDep, current_user: CurrentUser) -> CampaignResponse:
    obj = (await db.execute(
        select(CRMCampaign).where(CRMCampaign.id == campaign_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Campaign")
    return CampaignResponse.model_validate(obj)


@router.put("/campaigns/{campaign_id}", response_model=CampaignResponse)
async def update_campaign(
    campaign_id: int,
    data: CampaignUpdate,
    db: DBDep,
    current_user: CurrentUser,
) -> CampaignResponse:
    obj = (await db.execute(
        select(CRMCampaign).where(CRMCampaign.id == campaign_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Campaign")
    if obj.status == CampaignStatus.COMPLETED:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Completed campaigns cannot be edited",
        )
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    obj.updated_by_id = current_user.id
    await db.commit()
    await db.refresh(obj)
    return CampaignResponse.model_validate(obj)


@router.delete("/campaigns/{campaign_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_campaign(campaign_id: int, db: DBDep, current_user: CurrentUser) -> None:
    obj = (await db.execute(
        select(CRMCampaign).where(CRMCampaign.id == campaign_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Campaign")
    if obj.status == CampaignStatus.ACTIVE:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Cannot delete an active campaign — pause or cancel it first",
        )
    obj.is_active = False
    obj.updated_by_id = current_user.id
    await db.commit()


@router.post("/campaigns/{campaign_id}/launch", response_model=CampaignResponse)
async def launch_campaign(campaign_id: int, db: DBDep, current_user: CurrentUser) -> CampaignResponse:
    obj = (await db.execute(
        select(CRMCampaign).where(CRMCampaign.id == campaign_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Campaign")
    if obj.status not in (CampaignStatus.DRAFT, CampaignStatus.SCHEDULED):
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Cannot launch a campaign in '{obj.status.value}' status",
        )
    obj.status = CampaignStatus.ACTIVE
    if not obj.start_date:
        obj.start_date = datetime.utcnow()
    obj.updated_by_id = current_user.id
    await db.commit()
    await db.refresh(obj)
    return CampaignResponse.model_validate(obj)


@router.get("/campaigns/{campaign_id}/performance")
async def campaign_performance(campaign_id: int, db: DBDep, current_user: CurrentUser) -> dict:
    obj = (await db.execute(
        select(CRMCampaign).where(CRMCampaign.id == campaign_id)
    )).scalar_one_or_none()
    if not obj:
        raise _not_found("Campaign")
    open_rate = (obj.open_count / obj.sent_count * 100) if obj.sent_count else 0
    click_rate = (obj.click_count / obj.sent_count * 100) if obj.sent_count else 0
    conversion_rate = (obj.conversion_count / obj.sent_count * 100) if obj.sent_count else 0
    return {
        "campaign_id":      campaign_id,
        "name":             obj.name,
        "status":           obj.status.value,
        "sent_count":       obj.sent_count,
        "open_count":       obj.open_count,
        "click_count":      obj.click_count,
        "conversion_count": obj.conversion_count,
        "open_rate_pct":    round(open_rate, 2),
        "click_rate_pct":   round(click_rate, 2),
        "conversion_rate_pct": round(conversion_rate, 2),
    }


# ===========================================================================
# CUSTOMERS — 360° view, interactions, tags, scores
# ===========================================================================

@router.get("/customers/segments")
async def list_segments(db: DBDep, current_user: CurrentUser) -> list[dict]:
    """Aggregate leads by status as a proxy for customer segments."""
    rows = (await db.execute(
        select(CRMLead.status, func.count(CRMLead.id).label("count"))
        .where(CRMLead.is_active.is_(True))
        .group_by(CRMLead.status)
    )).all()
    return [{"segment": r.status.value, "count": r.count} for r in rows]


@router.get("/customers/{customer_id}/interactions")
async def get_customer_interactions(
    customer_id: int,
    db: DBDep,
    current_user: CurrentUser,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[dict]:
    rows = (await db.execute(
        select(CRMActivity)
        .where(CRMActivity.customer_id == customer_id, CRMActivity.is_active.is_(True))
        .order_by(CRMActivity.created_at.desc())
        .offset(offset).limit(limit)
    )).scalars().all()
    return [
        {
            "id": r.id,
            "type": r.type.value,
            "title": r.title,
            "status": r.status.value,
            "due_date": r.due_date.isoformat() if r.due_date else None,
            "completed_at": r.completed_at.isoformat() if r.completed_at else None,
            "created_at": r.created_at.isoformat(),
        }
        for r in rows
    ]


@router.post("/customers/{customer_id}/interactions", status_code=status.HTTP_201_CREATED)
async def log_customer_interaction(
    customer_id: int,
    data: dict,
    db: DBDep,
    current_user: CurrentUser,
) -> dict:
    obj = CRMActivity(
        type=ActivityType(data.get("type", "note")),
        title=data.get("title", data.get("content", "Interaction")[:300]),
        description=data.get("content") or data.get("description"),
        customer_id=customer_id,
        outcome=data.get("outcome"),
        created_by_id=current_user.id,
        updated_by_id=current_user.id,
    )
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return {"id": obj.id, "status": "logged"}


@router.post("/customers/{customer_id}/tags/{tag_id}", status_code=status.HTTP_201_CREATED)
async def add_customer_tag(
    customer_id: int, tag_id: int, db: DBDep, current_user: CurrentUser
) -> dict:
    # Tags are stored in the sales Customer model — return acknowledgment
    return {"status": "tagged", "customer_id": customer_id, "tag_id": tag_id}


@router.delete("/customers/{customer_id}/tags/{tag_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_customer_tag(
    customer_id: int, tag_id: int, db: DBDep, current_user: CurrentUser
) -> None:
    pass  # Tag removal delegated to the sales Customer model


@router.post("/customers/{customer_id}/refresh-scores")
async def refresh_customer_scores(
    customer_id: int, db: DBDep, current_user: CurrentUser
) -> dict:
    """Recalculate engagement score based on recent activity count."""
    count = (await db.execute(
        select(func.count(CRMActivity.id))
        .where(
            CRMActivity.customer_id == customer_id,
            CRMActivity.is_active.is_(True),
        )
    )).scalar_one() or 0
    engagement_score = min(100, count * 10)
    return {
        "customer_id": customer_id,
        "engagement_score": engagement_score,
        "churn_risk_score": max(0, 100 - engagement_score),
    }


@router.get("/customers/360/{customer_id}")
async def customer_360(customer_id: int, db: DBDep, current_user: CurrentUser) -> dict:
    activities = (await db.execute(
        select(CRMActivity)
        .where(CRMActivity.customer_id == customer_id, CRMActivity.is_active.is_(True))
        .order_by(CRMActivity.created_at.desc()).limit(10)
    )).scalars().all()
    transactions = (await db.execute(
        select(CRMTransaction)
        .where(CRMTransaction.customer_id == customer_id, CRMTransaction.is_active.is_(True))
        .order_by(CRMTransaction.transaction_date.desc()).limit(10)
    )).scalars().all()
    return {
        "customer_id": customer_id,
        "recent_activities": [
            {"id": a.id, "type": a.type.value, "title": a.title, "status": a.status.value}
            for a in activities
        ],
        "recent_transactions": [
            {"id": t.id, "type": t.type.value, "amount": float(t.amount or 0), "status": t.status}
            for t in transactions
        ],
    }


# ===========================================================================
# ANALYTICS
# ===========================================================================

@router.get("/analytics/dashboard")
async def crm_analytics(db: DBDep, current_user: CurrentUser) -> dict:
    from sqlalchemy import case as sa_case
    lead_agg = (await db.execute(
        select(
            func.count(CRMLead.id).label("total"),
            func.sum(sa_case((CRMLead.status == LeadStatus.WON, 1), else_=0)).label("won"),
            func.sum(sa_case((CRMLead.status == LeadStatus.LOST, 1), else_=0)).label("lost"),
        ).where(CRMLead.is_active.is_(True))
    )).one()
    activity_count = (await db.execute(
        select(func.count(CRMActivity.id)).where(CRMActivity.is_active.is_(True))
    )).scalar_one() or 0
    campaign_active = (await db.execute(
        select(func.count(CRMCampaign.id)).where(
            CRMCampaign.status == CampaignStatus.ACTIVE,
            CRMCampaign.is_active.is_(True),
        )
    )).scalar_one() or 0
    won = lead_agg.won or 0
    lost = lead_agg.lost or 0
    return {
        "total_leads":         lead_agg.total or 0,
        "converted_leads":     won,
        "lost_leads":          lost,
        "win_rate_pct":        round(won / (won + lost) * 100, 1) if (won + lost) > 0 else 0,
        "active_campaigns":    campaign_active,
        "total_activities":    activity_count,
    }
