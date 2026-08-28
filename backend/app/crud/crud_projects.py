"""
Projects Module - CRUD Layer (Repository Pattern)
TOP WorX ERP System

Pattern: Async SQLAlchemy, CRUD classes, offset/limit pagination — matches inventory.py crud.
"""
from __future__ import annotations

from decimal import Decimal
from typing import Optional, Sequence

from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.projects import Project, ProjectStatus, ProjectTask
from app.schemas.projects import ProjectCreate, ProjectUpdate, TaskCreate, TaskUpdate


# ===========================================================================
# Project CRUD
# ===========================================================================
class ProjectCRUD:
    async def get(self, db: AsyncSession, project_id: int) -> Optional[Project]:
        result = await db.execute(
            select(Project).where(Project.id == project_id, Project.is_active == True)
        )
        return result.scalar_one_or_none()

    async def list(
        self,
        db: AsyncSession,
        *,
        status: Optional[ProjectStatus] = None,
        manager_id: Optional[int] = None,
        is_active: Optional[bool] = True,
        offset: int = 0,
        limit: int = 50,
    ) -> tuple[int, Sequence[Project]]:
        conditions = []
        if is_active is not None:
            conditions.append(Project.is_active == is_active)
        if status is not None:
            conditions.append(Project.status == status)
        if manager_id is not None:
            conditions.append(Project.manager_id == manager_id)

        where_clause = and_(*conditions) if conditions else True

        count_result = await db.execute(
            select(func.count()).select_from(Project).where(where_clause)
        )
        total = count_result.scalar_one()

        rows_result = await db.execute(
            select(Project).where(where_clause).offset(offset).limit(limit).order_by(Project.id.desc())
        )
        return total, rows_result.scalars().all()

    async def create(
        self, db: AsyncSession, data: ProjectCreate, *, user_id: int
    ) -> Project:
        obj = Project(**data.model_dump(), created_by=user_id, updated_by=user_id)
        db.add(obj)
        await db.flush()
        await db.refresh(obj)
        return obj

    async def update(
        self, db: AsyncSession, obj: Project, data: ProjectUpdate, *, user_id: int
    ) -> Project:
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(obj, field, value)
        obj.updated_by = user_id
        await db.flush()
        await db.refresh(obj)
        return obj

    async def delete(self, db: AsyncSession, obj: Project, *, user_id: int) -> Project:
        obj.is_active = False
        obj.updated_by = user_id
        await db.flush()
        return obj

    async def dashboard_stats(self, db: AsyncSession) -> dict:
        """
        Performance: single aggregation query replaces loading all Project rows
        into Python for counting. Uses func.sum(case(...)) pattern.
        """
        from sqlalchemy import case as sa_case, Numeric
        agg = (await db.execute(
            select(
                func.count(Project.id).label("total"),
                func.sum(sa_case((Project.status == ProjectStatus.PLANNING, 1), else_=0)).label("planning"),
                func.sum(sa_case((Project.status == ProjectStatus.ACTIVE, 1), else_=0)).label("active"),
                func.sum(sa_case((Project.status == ProjectStatus.COMPLETED, 1), else_=0)).label("completed"),
                func.sum(sa_case((Project.status == ProjectStatus.ON_HOLD, 1), else_=0)).label("on_hold"),
                func.coalesce(func.sum(Project.budget), Decimal("0")).label("total_budget"),
            ).where(Project.is_active == True)
        )).one()
        return {
            "total":        agg.total or 0,
            "planning":     agg.planning or 0,
            "active":       agg.active or 0,
            "completed":    agg.completed or 0,
            "on_hold":      agg.on_hold or 0,
            "total_budget": Decimal(str(agg.total_budget)),
        }


# ===========================================================================
# Task CRUD
# ===========================================================================
class TaskCRUD:
    async def get(self, db: AsyncSession, task_id: int) -> Optional[ProjectTask]:
        result = await db.execute(
            select(ProjectTask).where(ProjectTask.id == task_id, ProjectTask.is_active == True)
        )
        return result.scalar_one_or_none()

    async def list_for_project(
        self,
        db: AsyncSession,
        project_id: int,
        offset: int = 0,
        limit: int = 50,
    ) -> tuple[int, Sequence[ProjectTask]]:
        conditions = and_(ProjectTask.project_id == project_id, ProjectTask.is_active == True)
        count = await db.execute(select(func.count()).select_from(ProjectTask).where(conditions))
        rows = await db.execute(
            select(ProjectTask).where(conditions).offset(offset).limit(limit)
        )
        return count.scalar_one(), rows.scalars().all()

    async def create(
        self, db: AsyncSession, data: TaskCreate, *, user_id: int
    ) -> ProjectTask:
        obj = ProjectTask(**data.model_dump(), created_by=user_id, updated_by=user_id)
        db.add(obj)
        await db.flush()
        await db.refresh(obj)
        return obj

    async def update(
        self, db: AsyncSession, obj: ProjectTask, data: TaskUpdate, *, user_id: int
    ) -> ProjectTask:
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(obj, field, value)
        obj.updated_by = user_id
        await db.flush()
        await db.refresh(obj)
        return obj


project_crud = ProjectCRUD()
task_crud = TaskCRUD()
