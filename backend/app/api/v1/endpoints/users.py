"""
backend/app/api/v1/endpoints/users.py

FIXES APPLIED:
  BUG-2 (continued): The previous version imported auth_enhanced.User and ran
         ORM queries that map columns not present in the current DB schema
         (first_name, last_name, status, employee_id, etc.).
         Every request to /users/* would crash with OperationalError.

         Fix: replaced all ORM queries with raw SQL text() — same strategy
         used in auth_service.py and deps.py.

         SimpleUser is imported from deps.py — it is already populated by
         get_current_active_user() and contains everything the /me endpoints
         need.  List/search queries build their own dicts via raw SQL.

  model_validate: replaced with from_user_dict() constructor on UserPublic
         since SimpleUser is a dataclass, not an ORM model.
"""
from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import text
from typing import List, Optional

from app.api.deps import DBDep, CurrentUser, CurrentAdminUser, SimpleUser
from app.schemas.user import UserPublic, UserUpdate

router = APIRouter()


# ── Helper ────────────────────────────────────────────────────────────────────

def _simple_user_to_public(user: SimpleUser) -> UserPublic:
    """Convert SimpleUser dataclass → UserPublic schema."""
    return UserPublic(
        id=user.id,
        email=user.email,
        name=user.full_name or user.username or user.email,
        role=user.role,
        username=user.username,
        full_name=user.full_name,
        is_active=user.is_active,
        roles=user.roles,
    )


def _row_to_public(row) -> UserPublic:
    """Convert a SQLAlchemy Row from a raw SELECT into UserPublic."""
    role_raw = row.role or "staff"
    role = role_raw.lower()
    full_name = getattr(row, "full_name", None) or ""
    username = getattr(row, "username", None) or ""
    email = row.email or ""
    name = full_name or username or email
    return UserPublic(
        id=row.id,
        email=email,
        name=name,
        role=role,
        username=username,
        full_name=full_name,
        is_active=bool(row.is_active),
        roles=[role],
    )


# ── Endpoints ─────────────────────────────────────────────────────────────────

@router.get("/me", response_model=UserPublic)
async def get_current_user_info(current_user: CurrentUser) -> UserPublic:
    """Get current authenticated user profile."""
    return _simple_user_to_public(current_user)


@router.put("/me", response_model=UserPublic)
async def update_current_user(
    data: UserUpdate,
    current_user: CurrentUser,
    db: DBDep,
) -> UserPublic:
    """Update the current user's own profile (email, full_name, username)."""
    update_data = data.model_dump(exclude_unset=True)
    # Remove password from general update — requires a dedicated change-password endpoint
    update_data.pop("password", None)
    update_data.pop("is_superuser", None)

    if not update_data:
        return _simple_user_to_public(current_user)

    set_clauses = ", ".join(f"{k} = :{k}" for k in update_data)
    update_data["uid"] = current_user.id
    await db.execute(
        text(f"UPDATE users SET {set_clauses} WHERE id = :uid"),
        update_data,
    )
    await db.commit()

    # Re-fetch to return updated values
    result = await db.execute(
        text(
            "SELECT id, username, email, full_name, role, is_active, is_superuser "
            "FROM users WHERE id = :uid"
        ),
        {"uid": current_user.id},
    )
    row = result.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    return _row_to_public(row)


@router.get("/stats/count", response_model=dict)
async def get_user_stats(db: DBDep, current_user: CurrentUser) -> dict:
    """Get basic user count statistics."""
    total_row = await db.execute(text("SELECT COUNT(*) FROM users"))
    total = total_row.scalar() or 0

    active_row = await db.execute(
        text("SELECT COUNT(*) FROM users WHERE is_active = 1")
    )
    active = active_row.scalar() or 0

    return {
        "total": total,
        "active": active,
        "inactive": total - active,
    }


@router.get("/", response_model=List[UserPublic])
async def list_users(
    db: DBDep,
    current_user: CurrentAdminUser,
    search: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
) -> List[UserPublic]:
    """List all users with optional search (admin only)."""
    if search:
        pattern = f"%{search}%"
        result = await db.execute(
            text(
                "SELECT id, username, email, full_name, role, is_active, is_superuser "
                "FROM users "
                "WHERE email LIKE :pattern OR username LIKE :pattern OR full_name LIKE :pattern "
                "ORDER BY id "
                "LIMIT :limit OFFSET :skip"
            ),
            {"pattern": pattern, "limit": limit, "skip": skip},
        )
    else:
        result = await db.execute(
            text(
                "SELECT id, username, email, full_name, role, is_active, is_superuser "
                "FROM users "
                "ORDER BY id "
                "LIMIT :limit OFFSET :skip"
            ),
            {"limit": limit, "skip": skip},
        )
    rows = result.fetchall()
    return [_row_to_public(r) for r in rows]


@router.get("/{user_id}", response_model=UserPublic)
async def get_user_by_id(
    user_id: int,
    db: DBDep,
    current_user: CurrentUser,
) -> UserPublic:
    """Get any user by ID."""
    result = await db.execute(
        text(
            "SELECT id, username, email, full_name, role, is_active, is_superuser "
            "FROM users WHERE id = :uid"
        ),
        {"uid": user_id},
    )
    row = result.fetchone()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return _row_to_public(row)


@router.put("/{user_id}", response_model=UserPublic)
async def update_user(
    user_id: int,
    data: UserUpdate,
    db: DBDep,
    current_user: CurrentAdminUser,
) -> UserPublic:
    """Update any user by ID (admin only)."""
    # Check exists
    check = await db.execute(
        text("SELECT id FROM users WHERE id = :uid"), {"uid": user_id}
    )
    if not check.fetchone():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    update_data = data.model_dump(exclude_unset=True)
    update_data.pop("password", None)

    if update_data:
        set_clauses = ", ".join(f"{k} = :{k}" for k in update_data)
        update_data["uid"] = user_id
        await db.execute(
            text(f"UPDATE users SET {set_clauses} WHERE id = :uid"),
            update_data,
        )
        await db.commit()

    result = await db.execute(
        text(
            "SELECT id, username, email, full_name, role, is_active, is_superuser "
            "FROM users WHERE id = :uid"
        ),
        {"uid": user_id},
    )
    row = result.fetchone()
    return _row_to_public(row)
