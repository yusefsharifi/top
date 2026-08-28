"""
Quality Module - FastAPI Router
TOP WorX ERP System

Register in api.py:
    from app.api.v1.endpoints import quality
    api_router.include_router(quality.router, prefix="/quality", tags=["Quality"])
"""
from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query, status

from app.api.deps import CurrentUser, DBDep
from app.crud.quality import audit_crud, inspection_crud, nc_crud, standard_crud
from app.schemas.quality import (
    AuditCreate,
    AuditResponse,
    AuditUpdate,
    InspectionCreate,
    InspectionResponse,
    InspectionUpdate,
    NonConformanceCreate,
    NonConformanceResolve,
    NonConformanceResponse,
    StandardResponse,
)

router = APIRouter()


# ===========================================================================
# INSPECTIONS
# ===========================================================================
@router.get("/inspections", response_model=list[InspectionResponse])
async def list_inspections(
    db: DBDep,
    current_user: CurrentUser,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[InspectionResponse]:
    _, rows = await inspection_crud.list(db, offset=offset, limit=limit)
    return [InspectionResponse.model_validate(r) for r in rows]


@router.post("/inspections", response_model=InspectionResponse, status_code=status.HTTP_201_CREATED)
async def create_inspection(
    data: InspectionCreate,
    db: DBDep,
    current_user: CurrentUser,
) -> InspectionResponse:
    obj = await inspection_crud.create(db, data, user_id=current_user.id)
    await db.commit()
    return InspectionResponse.model_validate(obj)


@router.get("/inspections/{inspection_id}", response_model=InspectionResponse)
async def get_inspection(
    inspection_id: int,
    db: DBDep,
    current_user: CurrentUser,
) -> InspectionResponse:
    obj = await inspection_crud.get(db, inspection_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Inspection not found")
    return InspectionResponse.model_validate(obj)


@router.put("/inspections/{inspection_id}", response_model=InspectionResponse)
async def update_inspection(
    inspection_id: int,
    data: InspectionUpdate,
    db: DBDep,
    current_user: CurrentUser,
) -> InspectionResponse:
    obj = await inspection_crud.get(db, inspection_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Inspection not found")
    obj = await inspection_crud.update(db, obj, data, user_id=current_user.id)
    await db.commit()
    return InspectionResponse.model_validate(obj)


# ===========================================================================
# AUDITS
# ===========================================================================
@router.get("/audits", response_model=list[AuditResponse])
async def list_audits(
    db: DBDep,
    current_user: CurrentUser,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[AuditResponse]:
    _, rows = await audit_crud.list(db, offset=offset, limit=limit)
    return [AuditResponse.model_validate(r) for r in rows]


@router.post("/audits", response_model=AuditResponse, status_code=status.HTTP_201_CREATED)
async def create_audit(
    data: AuditCreate,
    db: DBDep,
    current_user: CurrentUser,
) -> AuditResponse:
    obj = await audit_crud.create(db, data, user_id=current_user.id)
    await db.commit()
    return AuditResponse.model_validate(obj)


# ===========================================================================
# STANDARDS
# ===========================================================================
@router.get("/standards", response_model=list[StandardResponse])
async def list_standards(
    db: DBDep,
    current_user: CurrentUser,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[StandardResponse]:
    _, rows = await standard_crud.list(db, offset=offset, limit=limit)
    return [StandardResponse.model_validate(r) for r in rows]


# ===========================================================================
# NON-CONFORMANCES
# ===========================================================================
@router.get("/non-conformances", response_model=list[NonConformanceResponse])
async def list_non_conformances(
    db: DBDep,
    current_user: CurrentUser,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[NonConformanceResponse]:
    _, rows = await nc_crud.list(db, offset=offset, limit=limit)
    return [NonConformanceResponse.model_validate(r) for r in rows]


@router.post("/non-conformances", response_model=NonConformanceResponse, status_code=status.HTTP_201_CREATED)
async def create_non_conformance(
    data: NonConformanceCreate,
    db: DBDep,
    current_user: CurrentUser,
) -> NonConformanceResponse:
    obj = await nc_crud.create(db, data, user_id=current_user.id)
    await db.commit()
    return NonConformanceResponse.model_validate(obj)


@router.post("/non-conformances/{nc_id}/resolve", response_model=NonConformanceResponse)
async def resolve_non_conformance(
    nc_id: int,
    data: NonConformanceResolve,
    db: DBDep,
    current_user: CurrentUser,
) -> NonConformanceResponse:
    obj = await nc_crud.get(db, nc_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Non-conformance not found")
    obj = await nc_crud.resolve(db, obj, data, user_id=current_user.id)
    await db.commit()
    return NonConformanceResponse.model_validate(obj)
