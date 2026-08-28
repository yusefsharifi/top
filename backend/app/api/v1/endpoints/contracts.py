"""
Contracts Module - FastAPI Router
TOP WorX ERP System

Pattern: Async SQLAlchemy, DBDep/CurrentUser from app.api.deps,
         Integer PKs, created_at/updated_at, is_active soft-delete.

Register in api.py:
    from app.api.v1.endpoints import contracts
    api_router.include_router(contracts.router, prefix="/contracts", tags=["Contracts"])
"""
from __future__ import annotations

import enum
import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import (
    Boolean, Date, DateTime, Enum, ForeignKey, Integer,
    JSON, Numeric, String, Text, UniqueConstraint, func, select,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.api.deps import DBDep, CurrentUser
from app.models.base import Base

# ===========================================================================
# ENUMS
# ===========================================================================

class ContractType(str, enum.Enum):
    SERVICE = "service"
    SALES = "sales"
    PURCHASE = "purchase"
    EMPLOYMENT = "employment"
    NDA = "nda"
    OTHER = "other"


class ContractStatus(str, enum.Enum):
    DRAFT = "draft"
    PENDING_APPROVAL = "pending_approval"
    ACTIVE = "active"
    EXPIRED = "expired"
    TERMINATED = "terminated"


# ===========================================================================
# MODELS
# ===========================================================================

class Contract(Base):
    __tablename__ = "contracts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    type: Mapped[Optional[ContractType]] = mapped_column(Enum(ContractType), nullable=True)
    status: Mapped[ContractStatus] = mapped_column(
        Enum(ContractStatus), nullable=False, default=ContractStatus.DRAFT
    )
    party_a_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    party_a_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    party_b_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    party_b_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    start_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    end_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    value: Mapped[Optional[Decimal]] = mapped_column(Numeric(15, 2), nullable=True)
    currency: Mapped[str] = mapped_column(String(3), default="USD", nullable=False)
    payment_terms: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    renewal_terms: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    termination_clause: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    document_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    parent_contract_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("contracts.id", ondelete="SET NULL"), nullable=True
    )
    approved_by: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    approved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )
    updated_by: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )

    clauses: Mapped[list["ContractClause"]] = relationship(
        "ContractClause", back_populates="contract", cascade="all, delete-orphan"
    )


class ContractTemplate(Base):
    __tablename__ = "contract_templates"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    content: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    variables: Mapped[Optional[list]] = mapped_column(JSON, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )


class ContractClause(Base):
    __tablename__ = "contract_clauses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    contract_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("contracts.id", ondelete="CASCADE"), nullable=False, index=True
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    clause_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    order_index: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    contract: Mapped["Contract"] = relationship("Contract", back_populates="clauses")


# ===========================================================================
# SCHEMAS
# ===========================================================================

_ro = ConfigDict(from_attributes=True)


class ContractCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    type: Optional[ContractType] = None
    party_a_id: Optional[int] = None
    party_a_name: Optional[str] = None
    party_b_id: Optional[int] = None
    party_b_name: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    value: Optional[Decimal] = None
    currency: str = "USD"
    payment_terms: Optional[str] = None
    renewal_terms: Optional[str] = None
    termination_clause: Optional[str] = None
    document_url: Optional[str] = None
    parent_contract_id: Optional[int] = None


class ContractUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    type: Optional[ContractType] = None
    status: Optional[ContractStatus] = None
    party_a_id: Optional[int] = None
    party_a_name: Optional[str] = None
    party_b_id: Optional[int] = None
    party_b_name: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    value: Optional[Decimal] = None
    currency: Optional[str] = None
    payment_terms: Optional[str] = None
    renewal_terms: Optional[str] = None
    termination_clause: Optional[str] = None
    document_url: Optional[str] = None


class ContractResponse(BaseModel):
    model_config = _ro
    id: int
    code: str
    title: str
    description: Optional[str] = None
    type: Optional[ContractType] = None
    status: ContractStatus
    party_a_id: Optional[int] = None
    party_a_name: Optional[str] = None
    party_b_id: Optional[int] = None
    party_b_name: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    value: Optional[Decimal] = None
    currency: str
    document_url: Optional[str] = None
    parent_contract_id: Optional[int] = None
    approved_by: Optional[int] = None
    approved_at: Optional[datetime] = None
    is_active: bool
    created_by: Optional[int] = None
    created_at: datetime
    updated_at: datetime


class TemplateCreate(BaseModel):
    name: str
    type: Optional[str] = None
    content: Optional[str] = None
    variables: Optional[list[str]] = None


class TemplateResponse(BaseModel):
    model_config = _ro
    id: int
    name: str
    type: Optional[str] = None
    content: Optional[str] = None
    variables: Optional[list] = None
    is_active: bool
    created_at: datetime


class ClauseCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    content: str
    clause_type: Optional[str] = None
    order_index: int = 0


class ClauseUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    clause_type: Optional[str] = None
    order_index: Optional[int] = None
    is_active: Optional[bool] = None


class ClauseResponse(BaseModel):
    model_config = _ro
    id: int
    contract_id: int
    title: str
    content: str
    clause_type: Optional[str] = None
    order_index: int
    is_active: bool


# ===========================================================================
# HELPERS
# ===========================================================================

def _gen_code() -> str:
    return f"CNT-{uuid.uuid4().hex[:8].upper()}"


async def _get_contract(db, contract_id: int) -> Contract:
    result = await db.execute(
        select(Contract).where(Contract.id == contract_id, Contract.is_active == True)
    )
    obj = result.scalar_one_or_none()
    if not obj:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Contract not found")
    return obj


# ===========================================================================
# ROUTER
# ===========================================================================

router = APIRouter()


# ── Contracts ─────────────────────────────────────────────────────────────────

@router.get("", response_model=list[ContractResponse])
async def list_contracts(
    db: DBDep,
    current_user: CurrentUser,
    contract_status: Optional[ContractStatus] = None,
    contract_type: Optional[ContractType] = None,
    party_id: Optional[int] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    search: Optional[str] = None,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[ContractResponse]:
    from sqlalchemy import and_
    conditions = [Contract.is_active == True]
    if contract_status:
        conditions.append(Contract.status == contract_status)
    if contract_type:
        conditions.append(Contract.type == contract_type)
    if party_id:
        from sqlalchemy import or_
        conditions.append(or_(Contract.party_a_id == party_id, Contract.party_b_id == party_id))
    if date_from:
        conditions.append(Contract.start_date >= date_from)
    if date_to:
        conditions.append(Contract.end_date <= date_to)
    if search:
        conditions.append(Contract.title.ilike(f"%{search}%"))
    rows = await db.execute(
        select(Contract).where(and_(*conditions)).offset(offset).limit(limit).order_by(Contract.id.desc())
    )
    return [ContractResponse.model_validate(r) for r in rows.scalars().all()]


@router.post("", response_model=ContractResponse, status_code=status.HTTP_201_CREATED)
async def create_contract(data: ContractCreate, db: DBDep, current_user: CurrentUser) -> ContractResponse:
    obj = Contract(**data.model_dump(), code=_gen_code(), created_by=current_user.id, updated_by=current_user.id)
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return ContractResponse.model_validate(obj)


@router.get("/templates", response_model=list[TemplateResponse])
async def list_templates(
    db: DBDep, current_user: CurrentUser,
    contract_type: Optional[str] = None,
) -> list[TemplateResponse]:
    from sqlalchemy import and_
    cond = [ContractTemplate.is_active == True]
    if contract_type:
        cond.append(ContractTemplate.type == contract_type)
    rows = await db.execute(select(ContractTemplate).where(and_(*cond)))
    return [TemplateResponse.model_validate(r) for r in rows.scalars().all()]


@router.post("/templates", response_model=TemplateResponse, status_code=status.HTTP_201_CREATED)
async def create_template(data: TemplateCreate, db: DBDep, current_user: CurrentUser) -> TemplateResponse:
    obj = ContractTemplate(**data.model_dump())
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return TemplateResponse.model_validate(obj)


@router.post("/from-template/{template_id}", response_model=ContractResponse, status_code=status.HTTP_201_CREATED)
async def create_from_template(
    template_id: int, data: ContractCreate, db: DBDep, current_user: CurrentUser
) -> ContractResponse:
    result = await db.execute(
        select(ContractTemplate).where(ContractTemplate.id == template_id, ContractTemplate.is_active == True)
    )
    tmpl = result.scalar_one_or_none()
    if not tmpl:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Template not found")
    payload = data.model_dump()
    if not payload.get("payment_terms") and tmpl.content:
        payload["payment_terms"] = tmpl.content
    obj = Contract(**payload, code=_gen_code(), type=data.type or tmpl.type,
                   created_by=current_user.id, updated_by=current_user.id)
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return ContractResponse.model_validate(obj)


@router.get("/clauses/{clause_id}", response_model=ClauseResponse)
async def get_clause(clause_id: int, db: DBDep, current_user: CurrentUser) -> ClauseResponse:
    result = await db.execute(select(ContractClause).where(ContractClause.id == clause_id))
    obj = result.scalar_one_or_none()
    if not obj:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Clause not found")
    return ClauseResponse.model_validate(obj)


@router.put("/clauses/{clause_id}", response_model=ClauseResponse)
async def update_clause(clause_id: int, data: ClauseUpdate, db: DBDep, current_user: CurrentUser) -> ClauseResponse:
    result = await db.execute(select(ContractClause).where(ContractClause.id == clause_id))
    obj = result.scalar_one_or_none()
    if not obj:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Clause not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    await db.commit()
    await db.refresh(obj)
    return ClauseResponse.model_validate(obj)


@router.delete("/clauses/{clause_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_clause(clause_id: int, db: DBDep, current_user: CurrentUser) -> None:
    result = await db.execute(select(ContractClause).where(ContractClause.id == clause_id))
    obj = result.scalar_one_or_none()
    if not obj:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Clause not found")
    obj.is_active = False
    await db.commit()


@router.get("/{contract_id}", response_model=ContractResponse)
async def get_contract(contract_id: int, db: DBDep, current_user: CurrentUser) -> ContractResponse:
    obj = await _get_contract(db, contract_id)
    return ContractResponse.model_validate(obj)


@router.put("/{contract_id}", response_model=ContractResponse)
async def update_contract(contract_id: int, data: ContractUpdate, db: DBDep, current_user: CurrentUser) -> ContractResponse:
    obj = await _get_contract(db, contract_id)
    if obj.status not in (ContractStatus.DRAFT, ContractStatus.PENDING_APPROVAL):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Only draft/pending contracts can be edited")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    obj.updated_by = current_user.id
    await db.commit()
    await db.refresh(obj)
    return ContractResponse.model_validate(obj)


@router.delete("/{contract_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_contract(contract_id: int, db: DBDep, current_user: CurrentUser) -> None:
    obj = await _get_contract(db, contract_id)
    if obj.status != ContractStatus.DRAFT:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Only draft contracts can be deleted")
    obj.is_active = False
    obj.updated_by = current_user.id
    await db.commit()


@router.post("/{contract_id}/approve", response_model=ContractResponse)
async def approve_contract(
    contract_id: int, db: DBDep, current_user: CurrentUser, notes: Optional[str] = None
) -> ContractResponse:
    obj = await _get_contract(db, contract_id)
    obj.status = ContractStatus.ACTIVE
    obj.approved_by = current_user.id
    obj.approved_at = datetime.utcnow()
    obj.updated_by = current_user.id
    await db.commit()
    await db.refresh(obj)
    return ContractResponse.model_validate(obj)


@router.post("/{contract_id}/terminate", response_model=ContractResponse)
async def terminate_contract(
    contract_id: int, db: DBDep, current_user: CurrentUser,
    payload: dict = None,
) -> ContractResponse:
    obj = await _get_contract(db, contract_id)
    if obj.status != ContractStatus.ACTIVE:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Only active contracts can be terminated")
    obj.status = ContractStatus.TERMINATED
    obj.updated_by = current_user.id
    await db.commit()
    await db.refresh(obj)
    return ContractResponse.model_validate(obj)


@router.post("/{contract_id}/renew", response_model=ContractResponse, status_code=status.HTTP_201_CREATED)
async def renew_contract(
    contract_id: int, db: DBDep, current_user: CurrentUser,
    payload: Optional[dict] = None,
) -> ContractResponse:
    obj = await _get_contract(db, contract_id)
    p = payload or {}
    renewed = Contract(
        code=_gen_code(),
        title=f"Renewal: {obj.title}",
        description=obj.description,
        type=obj.type,
        status=ContractStatus.DRAFT,
        party_a_id=obj.party_a_id,
        party_a_name=obj.party_a_name,
        party_b_id=obj.party_b_id,
        party_b_name=obj.party_b_name,
        start_date=obj.end_date,
        end_date=p.get("new_end_date"),
        value=p.get("value") or obj.value,
        currency=obj.currency,
        payment_terms=obj.payment_terms,
        renewal_terms=obj.renewal_terms,
        termination_clause=obj.termination_clause,
        parent_contract_id=obj.id,
        created_by=current_user.id,
        updated_by=current_user.id,
    )
    db.add(renewed)
    await db.commit()
    await db.refresh(renewed)
    return ContractResponse.model_validate(renewed)


@router.get("/{contract_id}/clauses", response_model=list[ClauseResponse])
async def list_clauses(contract_id: int, db: DBDep, current_user: CurrentUser) -> list[ClauseResponse]:
    await _get_contract(db, contract_id)
    rows = await db.execute(
        select(ContractClause).where(
            ContractClause.contract_id == contract_id, ContractClause.is_active == True
        ).order_by(ContractClause.order_index)
    )
    return [ClauseResponse.model_validate(r) for r in rows.scalars().all()]


@router.post("/{contract_id}/clauses", response_model=ClauseResponse, status_code=status.HTTP_201_CREATED)
async def add_clause(contract_id: int, data: ClauseCreate, db: DBDep, current_user: CurrentUser) -> ClauseResponse:
    await _get_contract(db, contract_id)
    obj = ContractClause(contract_id=contract_id, **data.model_dump())
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return ClauseResponse.model_validate(obj)


@router.get("/{contract_id}/download")
async def download_contract(contract_id: int, db: DBDep, current_user: CurrentUser):
    from fastapi.responses import JSONResponse
    obj = await _get_contract(db, contract_id)
    if not obj.document_url:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="No document attached to this contract")
    # In production: return FileResponse(obj.document_url, media_type="application/pdf")
    return JSONResponse({"document_url": obj.document_url})
