"""
Projects Module - FastAPI Router
TOP WorX ERP System

Pattern: Async SQLAlchemy, DBDep/CurrentUser from app.api.deps, CRUD classes,
         offset/limit pagination, model_validate() — matches finance.py conventions.

Register in api.py:
    from app.api.v1.endpoints import projects
    api_router.include_router(projects.router, prefix="/projects", tags=["Projects"])
"""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status

from app.api.deps import CurrentUser, DBDep
from app.crud.projects import project_crud, task_crud
from app.models.projects import ProjectStatus
from app.schemas.projects import (
    ProjectCreate,
    ProjectDashboard,
    ProjectResponse,
    ProjectUpdate,
    TaskCreate,
    TaskResponse,
    TaskUpdate,
)

router = APIRouter()


# ===========================================================================
# PROJECTS
# ===========================================================================
@router.get("", response_model=list[ProjectResponse])
async def list_projects(
    db: DBDep,
    current_user: CurrentUser,
    status: Optional[ProjectStatus] = None,
    manager_id: Optional[int] = None,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[ProjectResponse]:
    _, rows = await project_crud.list(
        db, status=status, manager_id=manager_id, offset=offset, limit=limit
    )
    return [ProjectResponse.model_validate(r) for r in rows]


@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(
    data: ProjectCreate,
    db: DBDep,
    current_user: CurrentUser,
) -> ProjectResponse:
    obj = await project_crud.create(db, data, user_id=current_user.id)
    await db.commit()
    return ProjectResponse.model_validate(obj)


@router.get("/dashboard", response_model=ProjectDashboard)
async def project_dashboard(
    db: DBDep,
    current_user: CurrentUser,
) -> ProjectDashboard:
    stats = await project_crud.dashboard_stats(db)
    return ProjectDashboard(**stats)


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: int,
    db: DBDep,
    current_user: CurrentUser,
) -> ProjectResponse:
    obj = await project_crud.get(db, project_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return ProjectResponse.model_validate(obj)


@router.put("/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: int,
    data: ProjectUpdate,
    db: DBDep,
    current_user: CurrentUser,
) -> ProjectResponse:
    obj = await project_crud.get(db, project_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    obj = await project_crud.update(db, obj, data, user_id=current_user.id)
    await db.commit()
    return ProjectResponse.model_validate(obj)


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_project(
    project_id: int,
    db: DBDep,
    current_user: CurrentUser,
) -> None:
    obj = await project_crud.get(db, project_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    await project_crud.delete(db, obj, user_id=current_user.id)
    await db.commit()


# ===========================================================================
# TASKS
# ===========================================================================
@router.get("/{project_id}/tasks", response_model=list[TaskResponse])
async def list_project_tasks(
    project_id: int,
    db: DBDep,
    current_user: CurrentUser,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[TaskResponse]:
    project = await project_crud.get(db, project_id)
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    _, rows = await task_crud.list_for_project(db, project_id, offset=offset, limit=limit)
    return [TaskResponse.model_validate(r) for r in rows]


@router.post("/tasks", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
async def create_task(
    data: TaskCreate,
    db: DBDep,
    current_user: CurrentUser,
) -> TaskResponse:
    project = await project_crud.get(db, data.project_id)
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    obj = await task_crud.create(db, data, user_id=current_user.id)
    await db.commit()
    return TaskResponse.model_validate(obj)


@router.put("/tasks/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: int,
    data: TaskUpdate,
    db: DBDep,
    current_user: CurrentUser,
) -> TaskResponse:
    obj = await task_crud.get(db, task_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    obj = await task_crud.update(db, obj, data, user_id=current_user.id)
    await db.commit()
    return TaskResponse.model_validate(obj)


@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: int,
    db: DBDep,
    current_user: CurrentUser,
) -> None:
    """
    H2: Soft-delete a task (sets is_active=False).
    Returns 204 No Content on success, 404 if task not found.
    """
    obj = await task_crud.get(db, task_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    await task_crud.delete(db, obj, user_id=current_user.id)
    await db.commit()
