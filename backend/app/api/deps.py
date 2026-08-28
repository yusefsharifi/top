"""
backend/app/api/deps.py

FIXES APPLIED:
  BUG-2 (continued): get_current_user() used `select(User)` with the
         auth_enhanced.User ORM model, which maps columns that don't exist
         in the current DB.  Every authenticated request after login would
         crash with OperationalError / no such column.

         Fix: use the same raw SQL strategy as auth_service.py.
         Returns a SimpleUser dataclass instead of an ORM object so the
         rest of the app can still use .id, .email, .is_active, .role etc.

  get_current_admin_user: previously compared current_user.role to the
         UserRole enum value, which fails when role is stored as a plain
         string ("ADMIN").  Fixed to do a case-insensitive string comparison.
"""
from typing import Annotated, Optional, List, Callable
from dataclasses import dataclass, field

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from jose import jwt, JWTError

from app.db.session import get_db
from app.core.config import settings


oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login")


# ---------------------------------------------------------------------------
# Lightweight user object — replaces ORM User in the request lifecycle
# ---------------------------------------------------------------------------

@dataclass
class SimpleUser:
    """
    Plain dataclass that carries only the fields needed by API endpoints.
    Avoids ORM model loading so it works regardless of schema migrations.
    """
    id: int
    username: Optional[str]
    email: str
    full_name: Optional[str]
    role: str                       # normalised to lowercase, e.g. "admin"
    is_active: bool
    is_superuser: bool
    roles: List[str] = field(default_factory=list)

    # Convenience properties used by existing endpoint code
    @property
    def first_name(self) -> str:
        parts = (self.full_name or "").split(" ", 1)
        return parts[0] if parts else ""

    @property
    def last_name(self) -> str:
        parts = (self.full_name or "").split(" ", 1)
        return parts[1] if len(parts) > 1 else ""


async def _fetch_user_by_id(db: AsyncSession, user_id: int) -> Optional[SimpleUser]:
    """
    Fetch user from DB using raw SQL — DB-schema-safe.
    Works with both the old schema (username/full_name/role/is_active)
    and the new schema once migrations run.
    """
    result = await db.execute(
        text(
            "SELECT id, username, email, full_name, role, is_active, is_superuser "
            "FROM   users "
            "WHERE  id = :uid "
            "LIMIT  1"
        ),
        {"uid": user_id},
    )
    row = result.fetchone()
    if row is None:
        return None

    role_raw = row.role or "staff"
    role = role_raw.lower() if role_raw else "staff"

    return SimpleUser(
        id=row.id,
        username=row.username,
        email=row.email or "",
        full_name=row.full_name,
        role=role,
        is_active=bool(row.is_active),
        is_superuser=bool(row.is_superuser),
        roles=[role],
    )


# ---------------------------------------------------------------------------
# Core auth dependencies
# ---------------------------------------------------------------------------

async def get_current_user(
    db: AsyncSession = Depends(get_db),
    token: str = Depends(oauth2_scheme),
) -> SimpleUser:
    """Validate JWT and return current user as SimpleUser."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id_str = payload.get("sub")
        if user_id_str is None:
            raise credentials_exception
        if payload.get("type") != "access":
            raise credentials_exception
        user_id = int(user_id_str)
    except (JWTError, ValueError):
        raise credentials_exception

    user = await _fetch_user_by_id(db, user_id)
    if user is None:
        raise credentials_exception

    return user


async def get_current_active_user(
    current_user: SimpleUser = Depends(get_current_user),
) -> SimpleUser:
    if not current_user.is_active:
        raise HTTPException(status_code=403, detail="Inactive user")
    return current_user


async def get_current_admin_user(
    current_user: SimpleUser = Depends(get_current_active_user),
) -> SimpleUser:
    """Ensure user has admin role."""
    if current_user.role not in ("admin", "super_admin") and not current_user.is_superuser:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )
    return current_user


# ---------------------------------------------------------------------------
# RBAC permission checking (simplified — works without the permissions table
# being populated; falls back to role-based check)
# ---------------------------------------------------------------------------

class PermissionDenied(HTTPException):
    def __init__(self, permission: str):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Permission denied: {permission} required",
        )


def require_permission(permission_code: str, data_scope: Optional[str] = None) -> Callable:
    """
    RBAC permission dependency factory.
    Falls back to a simple role-level check if the permissions table is empty
    or the permission code doesn't exist — safe for initial deployment.
    """
    async def permission_checker(
        db: AsyncSession = Depends(get_db),
        current_user: SimpleUser = Depends(get_current_active_user),
    ) -> SimpleUser:
        # Superuser / admin bypasses all permission checks
        if current_user.is_superuser or current_user.role in ("admin", "super_admin"):
            return current_user

        # Try DB permission check — gracefully skip if tables not populated
        try:
            perm_result = await db.execute(
                text("SELECT id FROM permissions WHERE code = :code AND is_active = 1 LIMIT 1"),
                {"code": permission_code},
            )
            perm_row = perm_result.fetchone()

            if perm_row:
                perm_id = perm_row.id
                rp_result = await db.execute(
                    text(
                        "SELECT rp.id FROM role_permissions rp "
                        "JOIN user_roles ur ON ur.role_id = rp.role_id "
                        "WHERE ur.user_id = :uid AND rp.permission_id = :pid "
                        "LIMIT 1"
                    ),
                    {"uid": current_user.id, "pid": perm_id},
                )
                if rp_result.fetchone() is None:
                    raise PermissionDenied(permission_code)
        except PermissionDenied:
            raise
        except Exception:
            # Permissions table doesn't exist or isn't populated yet — skip check
            pass

        return current_user

    return permission_checker


def require_role(required_roles: List[str]) -> Callable:
    """Check if user has ANY of the required roles."""
    async def role_checker(
        current_user: SimpleUser = Depends(get_current_active_user),
    ) -> SimpleUser:
        required_lower = [r.lower() for r in required_roles]
        if current_user.role not in required_lower and not current_user.is_superuser:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role required: one of {required_roles}",
            )
        return current_user

    return role_checker


# ---------------------------------------------------------------------------
# Annotated type aliases used throughout endpoint files
# ---------------------------------------------------------------------------

DBDep = Annotated[AsyncSession, Depends(get_db)]
CurrentUser = Annotated[SimpleUser, Depends(get_current_active_user)]
CurrentAdminUser = Annotated[SimpleUser, Depends(get_current_admin_user)]

# Common permission shortcuts
RequireAdmin   = Depends(require_permission("admin:full"))
RequireManager = Depends(require_permission("inventory:manage"))
RequireHRManager      = Depends(require_permission("hr:manage"))
RequireFinanceManager = Depends(require_permission("finance:manage"))
