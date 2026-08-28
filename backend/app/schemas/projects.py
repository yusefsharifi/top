"""
Projects Module - Pydantic v2 Schemas
TOP WorX ERP System

Pattern: Pydantic v2 (ConfigDict, model_validate), _ro = ConfigDict(from_attributes=True)
         Matches inventory.py / hr.py schema conventions.
"""
from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models.projects import ProjectStatus, TaskPriority, TaskStatus

_ro = ConfigDict(from_attributes=True)


# ===========================================================================
# Project
# ===========================================================================
class ProjectBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    status: ProjectStatus = ProjectStatus.PLANNING
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    manager_id: Optional[int] = None
    budget: Optional[Decimal] = Field(None, ge=Decimal("0"))
    client_id: Optional[int] = None


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    status: Optional[ProjectStatus] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    manager_id: Optional[int] = None
    budget: Optional[Decimal] = Field(None, ge=Decimal("0"))
    client_id: Optional[int] = None
    is_active: Optional[bool] = None


class ProjectResponse(ProjectBase):
    model_config = _ro
    id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    created_by: Optional[int] = None


class ProjectDashboard(BaseModel):
    model_config = _ro
    total: int
    planning: int
    active: int
    completed: int
    on_hold: int
    total_budget: Decimal


# ===========================================================================
# ProjectTask
# ===========================================================================
class TaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=300)
    description: Optional[str] = None
    status: TaskStatus = TaskStatus.TODO
    priority: TaskPriority = TaskPriority.MEDIUM
    assignee_id: Optional[int] = None
    due_date: Optional[date] = None
    estimated_hours: Optional[Decimal] = Field(None, ge=Decimal("0"))


class TaskCreate(TaskBase):
    project_id: int


class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=300)
    description: Optional[str] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    assignee_id: Optional[int] = None
    due_date: Optional[date] = None
    estimated_hours: Optional[Decimal] = Field(None, ge=Decimal("0"))
    is_active: Optional[bool] = None


class TaskResponse(TaskBase):
    model_config = _ro
    id: int
    project_id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    created_by: Optional[int] = None
