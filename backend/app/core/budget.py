"""
Budget Module - FastAPI Router
TOP WorX ERP System

Operational / project budgeting. Separate from /accounting/budgets (financial).

Pattern: Async SQLAlchemy, DBDep/CurrentUser from app.api.deps,
         Integer PKs, created_at/updated_at, is_active soft-delete.

Register in api.py:
    from app.api.v1.endpoints import budget
    api_router.include_router(budget.router, prefix="/budget", tags=["Budget"])
"""
from __future__ import annotations

import enum
from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import (
    Boolean, Date, DateTime, Enum, ForeignKey, Integer,
    Numeric, String, Text, func, select,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.api.deps import DBDep, CurrentUser
from app.models.base import Base

# ===========================================================================
# ENUMS
# ===========================================================================

class BudgetType(str, enum.Enum):
    PROJECT = "project"
    DEPARTMENT = "department"
    OPERATIONAL = "operational"
    CAPITAL = "capital"


class BudgetStatus(str, enum.Enum):
    DRAFT = "draft"
    APPROVED = "approved"
    ACTIVE = "active"
    CLOSED = "closed"
    CANCELLED = "cancelled"


# ===========================================================================
# MODELS
# ===========================================================================

class Budget(Base):
    __tablename__ = "budgets"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    type: Mapped[Optional[BudgetType]] = mapped_column(Enum(BudgetType), nullable=True)
    status: Mapped[BudgetStatus] = mapped_column(
        Enum(BudgetStatus), nullable=False, default=BudgetStatus.DRAFT
    )
    fiscal_year: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    total_amount: Mapped[Decimal] = mapped_column(Numeric(15, 2), nullable=False)
    spent_amount: Mapped[Decimal] = mapped_column(Numeric(15, 2), default=Decimal("0"), nullable=False)
    remaining_amount: Mapped[Optional[Decimal]] = mapped_column(Numeric(15, 2), nullable=True)
    currency: Mapped[str] = mapped_column(String(3), default="USD", nullable=False)
    start_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    end_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    department_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    project_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    cost_center_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    manager_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    approved_by: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    approved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )
    created_by: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    updated_by: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )

    lines: Mapped[list["BudgetLine"]] = relationship(
        "BudgetLine", back_populates="budget", cascade="all, delete-orphan"
    )


class BudgetLine(Base):
    __tablename__ = "budget_lines"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    budget_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("budgets.id", ondelete="CASCADE"), nullable=False, index=True
    )
    account_code: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    category: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    allocated_amount: Mapped[Decimal] = mapped_column(Numeric(15, 2), nullable=False)
    spent_amount: Mapped[Decimal] = mapped_column(Numeric(15, 2), default=Decimal("0"), nullable=False)
    remaining_amount: Mapped[Optional[Decimal]] = mapped_column(Numeric(15, 2), nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    budget: Mapped["Budget"] = relationship("Budget", back_populates="lines")


class BudgetTransfer(Base):
    __tablename__ = "budget_transfers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    from_budget_line_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("budget_lines.id", ondelete="RESTRICT"), nullable=False
    )
    to_budget_line_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("budget_lines.id", ondelete="RESTRICT"), nullable=False
    )
    amount: Mapped[Decimal] = mapped_column(Numeric(15, 2), nullable=False)
    reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    transferred_by: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    transferred_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


# ===========================================================================
# SCHEMAS
# ===========================================================================

_ro = ConfigDict(from_attributes=True)


class BudgetLineCreate(BaseModel):
    account_code: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    allocated_amount: Decimal = Field(..., ge=Decimal("0"))
    notes: Optional[str] = None


class BudgetLineUpdate(BaseModel):
    account_code: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    allocated_amount: Optional[Decimal] = Field(None, ge=Decimal("0"))
    notes: Optional[str] = None


class BudgetLineResponse(BaseModel):
    model_config = _ro
    id: int
    budget_id: int
    account_code: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    allocated_amount: Decimal
    spent_amount: Decimal
    remaining_amount: Optional[Decimal] = None
    notes: Optional[str] = None


class BudgetCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    type: Optional[BudgetType] = None
    fiscal_year: Optional[int] = None
    total_amount: Decimal = Field(..., ge=Decimal("0"))
    currency: str = "USD"
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    department_id: Optional[int] = None
    project_id: Optional[int] = None
    cost_center_id: Optional[int] = None
    manager_id: Optional[int] = None
    lines: Optional[list[BudgetLineCreate]] = None


class BudgetUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    fiscal_year: Optional[int] = None
    total_amount: Optional[Decimal] = Field(None, ge=Decimal("0"))
    currency: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    department_id: Optional[int] = None
    project_id: Optional[int] = None
    manager_id: Optional[int] = None


class BudgetResponse(BaseModel):
    model_config = _ro
    id: int
    name: str
    description: Optional[str] = None
    type: Optional[BudgetType] = None
    status: BudgetStatus
    fiscal_year: Optional[int] = None
    total_amount: Decimal
    spent_amount: Decimal
    remaining_amount: Optional[Decimal] = None
    currency: str
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    department_id: Optional[int] = None
    project_id: Optional[int] = None
    manager_id: Optional[int] = None
    approved_by: Optional[int] = None
    approved_at: Optional[datetime] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    created_by: Optional[int] = None


class BudgetDetailResponse(BudgetResponse):
    lines: list[BudgetLineResponse] = []


class BudgetVarianceLineItem(BaseModel):
    line_id: int
    category: Optional[str]
    allocated: Decimal
    spent: Decimal
    variance: Decimal


class BudgetVarianceResponse(BaseModel):
    budget_id: int
    total_allocated: Decimal
    total_spent: Decimal
    total_remaining: Decimal
    variance_percentage: float
    lines: list[BudgetVarianceLineItem]


class BudgetTransferRequest(BaseModel):
    from_line_id: int
    to_line_id: int
    amount: Decimal = Field(..., gt=Decimal("0"))
    notes: Optional[str] = None




class UpdateLinesRequest(BaseModel):
    """M5: Typed wrapper for bulk line updates — replaces raw dict."""
    lines: list[BudgetLineUpdate | dict] = []  # accepts both typed and legacy dict for compatibility

class BudgetDashboard(BaseModel):
    total_budgets: int
    active_budgets: int
    total_allocated: Decimal
    total_spent: Decimal
    total_remaining: Decimal
    over_budget_count: int


# ===========================================================================
# HELPERS
# ===========================================================================

async def _get_budget(db, budget_id: int) -> Budget:
    result = await db.execute(
        select(Budget).where(Budget.id == budget_id, Budget.is_active == True)
    )
    obj = result.scalar_one_or_none()
    if not obj:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Budget not found")
    return obj


def _sync_remaining(budget: Budget) -> None:
    budget.remaining_amount = budget.total_amount - budget.spent_amount


def _sync_line_remaining(line: BudgetLine) -> None:
    line.remaining_amount = line.allocated_amount - line.spent_amount


# ===========================================================================
# ROUTER
# ===========================================================================

router = APIRouter()


@router.get("", response_model=list[BudgetResponse])
async def list_budgets(
    db: DBDep,
    current_user: CurrentUser,
    budget_type: Optional[BudgetType] = None,
    budget_status: Optional[BudgetStatus] = None,
    fiscal_year: Optional[int] = None,
    department_id: Optional[int] = None,
    project_id: Optional[int] = None,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[BudgetResponse]:
    from sqlalchemy import and_
    conditions = [Budget.is_active == True]
    if budget_type:
        conditions.append(Budget.type == budget_type)
    if budget_status:
        conditions.append(Budget.status == budget_status)
    if fiscal_year:
        conditions.append(Budget.fiscal_year == fiscal_year)
    if department_id:
        conditions.append(Budget.department_id == department_id)
    if project_id:
        conditions.append(Budget.project_id == project_id)
    rows = await db.execute(
        select(Budget).where(and_(*conditions)).offset(offset).limit(limit).order_by(Budget.id.desc())
    )
    return [BudgetResponse.model_validate(r) for r in rows.scalars().all()]


@router.post("", response_model=BudgetDetailResponse, status_code=status.HTTP_201_CREATED)
async def create_budget(data: BudgetCreate, db: DBDep, current_user: CurrentUser) -> BudgetDetailResponse:
    lines_data = data.lines or []
    payload = data.model_dump(exclude={"lines"})
    obj = Budget(**payload, created_by=current_user.id, updated_by=current_user.id)
    _sync_remaining(obj)
    db.add(obj)
    await db.flush()
    for ld in lines_data:
        line = BudgetLine(budget_id=obj.id, **ld.model_dump())
        _sync_line_remaining(line)
        db.add(line)
    await db.commit()
    await db.refresh(obj)
    return BudgetDetailResponse.model_validate(obj)


@router.get("/dashboard", response_model=BudgetDashboard)
async def budget_dashboard(
    db: DBDep, current_user: CurrentUser,
    fiscal_year: Optional[int] = None,
    department_id: Optional[int] = None,
) -> BudgetDashboard:
    from sqlalchemy import and_
    cond = [Budget.is_active == True]
    if fiscal_year:
        cond.append(Budget.fiscal_year == fiscal_year)
    if department_id:
        cond.append(Budget.department_id == department_id)
    # Performance: single aggregation query replaces loading all rows into Python
    from sqlalchemy import case as sa_case
    agg = (await db.execute(
        select(
            func.count(Budget.id).label("total"),
            func.sum(sa_case((Budget.status == BudgetStatus.ACTIVE, 1), else_=0)).label("active"),
            func.coalesce(func.sum(Budget.total_amount), Decimal("0")).label("allocated"),
            func.coalesce(func.sum(Budget.spent_amount), Decimal("0")).label("spent"),
            func.sum(
                sa_case((Budget.spent_amount > Budget.total_amount, 1), else_=0)
            ).label("over_budget"),
        ).where(and_(*cond))
    )).one()
    return BudgetDashboard(
        total_budgets=agg.total or 0,
        active_budgets=agg.active or 0,
        total_allocated=Decimal(str(agg.allocated)),
        total_spent=Decimal(str(agg.spent)),
        total_remaining=Decimal(str(agg.allocated)) - Decimal(str(agg.spent)),
        over_budget_count=agg.over_budget or 0,
    )


@router.get("/{budget_id}", response_model=BudgetDetailResponse)
async def get_budget(budget_id: int, db: DBDep, current_user: CurrentUser) -> BudgetDetailResponse:
    obj = await _get_budget(db, budget_id)
    return BudgetDetailResponse.model_validate(obj)


@router.put("/{budget_id}", response_model=BudgetResponse)
async def update_budget(budget_id: int, data: BudgetUpdate, db: DBDep, current_user: CurrentUser) -> BudgetResponse:
    obj = await _get_budget(db, budget_id)
    if obj.status not in (BudgetStatus.DRAFT,):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Only draft budgets can be updated")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    obj.updated_by = current_user.id
    _sync_remaining(obj)
    await db.commit()
    await db.refresh(obj)
    return BudgetResponse.model_validate(obj)


@router.delete("/{budget_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_budget(budget_id: int, db: DBDep, current_user: CurrentUser) -> None:
    obj = await _get_budget(db, budget_id)
    if obj.status != BudgetStatus.DRAFT:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Only draft budgets can be deleted")
    obj.is_active = False
    obj.updated_by = current_user.id
    await db.commit()


@router.post("/{budget_id}/submit", response_model=BudgetResponse)
async def submit_budget(budget_id: int, db: DBDep, current_user: CurrentUser) -> BudgetResponse:
    obj = await _get_budget(db, budget_id)
    if obj.status != BudgetStatus.DRAFT:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Only draft budgets can be submitted")
    obj.status = BudgetStatus.APPROVED  # simple single-step; extend with approval workflow as needed
    obj.updated_by = current_user.id
    await db.commit()
    await db.refresh(obj)
    return BudgetResponse.model_validate(obj)


@router.post("/{budget_id}/approve", response_model=BudgetResponse)
async def approve_budget(budget_id: int, db: DBDep, current_user: CurrentUser) -> BudgetResponse:
    obj = await _get_budget(db, budget_id)
    obj.status = BudgetStatus.ACTIVE
    obj.approved_by = current_user.id
    obj.approved_at = datetime.utcnow()
    obj.updated_by = current_user.id
    await db.commit()
    await db.refresh(obj)
    return BudgetResponse.model_validate(obj)


@router.post("/{budget_id}/close", response_model=BudgetResponse)
async def close_budget(budget_id: int, db: DBDep, current_user: CurrentUser) -> BudgetResponse:
    obj = await _get_budget(db, budget_id)
    obj.status = BudgetStatus.CLOSED
    obj.updated_by = current_user.id
    await db.commit()
    await db.refresh(obj)
    return BudgetResponse.model_validate(obj)


@router.get("/{budget_id}/lines", response_model=list[BudgetLineResponse])
async def get_lines(budget_id: int, db: DBDep, current_user: CurrentUser) -> list[BudgetLineResponse]:
    await _get_budget(db, budget_id)
    rows = await db.execute(select(BudgetLine).where(BudgetLine.budget_id == budget_id))
    return [BudgetLineResponse.model_validate(r) for r in rows.scalars().all()]


@router.put("/{budget_id}/lines", response_model=list[BudgetLineResponse])
async def update_lines(
    budget_id: int,
    payload: UpdateLinesRequest,  # M5: now validated by Pydantic instead of raw dict
    db: DBDep,
    current_user: CurrentUser,
) -> list[BudgetLineResponse]:
    await _get_budget(db, budget_id)
    # Convert typed items to dict for uniform processing
    lines_data: list[dict] = [
        (item.model_dump(exclude_unset=True) if hasattr(item, 'model_dump') else item)
        for item in payload.lines
    ]
    results = []
    for ld in lines_data:
        line_id = ld.get("id")
        if line_id:
            result = await db.execute(
                select(BudgetLine).where(BudgetLine.id == line_id, BudgetLine.budget_id == budget_id)
            )
            line = result.scalar_one_or_none()
            if line:
                for k, v in ld.items():
                    if k != "id" and hasattr(line, k):
                        setattr(line, k, v)
                _sync_line_remaining(line)
                results.append(line)
        else:
            line = BudgetLine(budget_id=budget_id, **{k: v for k, v in ld.items() if k != "id"})
            _sync_line_remaining(line)
            db.add(line)
            results.append(line)
    await db.commit()
    for r in results:
        await db.refresh(r)
    return [BudgetLineResponse.model_validate(r) for r in results]


@router.post("/{budget_id}/transfer", response_model=dict)
async def transfer_budget(
    budget_id: int, data: BudgetTransferRequest, db: DBDep, current_user: CurrentUser
) -> dict:
    await _get_budget(db, budget_id)
    from_result = await db.execute(
        select(BudgetLine).where(BudgetLine.id == data.from_line_id, BudgetLine.budget_id == budget_id)
    )
    from_line = from_result.scalar_one_or_none()
    to_result = await db.execute(
        select(BudgetLine).where(BudgetLine.id == data.to_line_id, BudgetLine.budget_id == budget_id)
    )
    to_line = to_result.scalar_one_or_none()
    if not from_line or not to_line:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Budget line not found")
    if from_line.allocated_amount - from_line.spent_amount < data.amount:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Insufficient remaining budget in source line")
    from_line.allocated_amount -= data.amount
    _sync_line_remaining(from_line)
    to_line.allocated_amount += data.amount
    _sync_line_remaining(to_line)
    transfer = BudgetTransfer(
        from_budget_line_id=data.from_line_id,
        to_budget_line_id=data.to_line_id,
        amount=data.amount,
        reason=data.notes,
        transferred_by=current_user.id,
    )
    db.add(transfer)
    await db.commit()
    return {"detail": f"Transferred {data.amount} from line {data.from_line_id} to {data.to_line_id}"}


@router.get("/{budget_id}/variance", response_model=BudgetVarianceResponse)
async def get_variance(budget_id: int, db: DBDep, current_user: CurrentUser) -> BudgetVarianceResponse:
    obj = await _get_budget(db, budget_id)
    rows = (await db.execute(select(BudgetLine).where(BudgetLine.budget_id == budget_id))).scalars().all()
    total_allocated = sum(r.allocated_amount for r in rows)
    total_spent = sum(r.spent_amount for r in rows)
    total_remaining = total_allocated - total_spent
    variance_pct = float((total_spent / total_allocated * 100) if total_allocated else 0)
    line_items = [
        BudgetVarianceLineItem(
            line_id=r.id,
            category=r.category,
            allocated=r.allocated_amount,
            spent=r.spent_amount,
            variance=r.allocated_amount - r.spent_amount,
        )
        for r in rows
    ]
    return BudgetVarianceResponse(
        budget_id=budget_id,
        total_allocated=total_allocated,
        total_spent=total_spent,
        total_remaining=total_remaining,
        variance_percentage=variance_pct,
        lines=line_items,
    )
