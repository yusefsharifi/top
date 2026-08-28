"""
backend/app/schemas/user.py

FIXES APPLIED:
  The UserPublic schema previously had a from_orm() classmethod that tried
  to read ORM relationship attributes (user_roles, role.name) which don't
  exist in the simple DB schema.  This caused AttributeError / lazy-load
  failures and contributed to the 500 errors.

  Fix: add from_user_dict() classmethod that reads from the plain dict
  returned by authenticate_user() / get_user_by_id().

  from_orm() is kept for backward compatibility with any other code that
  passes an ORM object (it is guarded against missing attributes).
"""
from typing import Optional, List
from pydantic import BaseModel, EmailStr
from datetime import datetime


# ---------------------------------------------------------------------------
# Request / internal schemas
# ---------------------------------------------------------------------------

class UserBase(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = None
    full_name: Optional[str] = None
    is_active: Optional[bool] = True
    is_superuser: bool = False
    role: Optional[str] = "staff"


class UserCreate(UserBase):
    email: EmailStr
    username: str
    password: str


class UserUpdate(UserBase):
    password: Optional[str] = None


class UserInDBBase(UserBase):
    id: Optional[int] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class User(UserInDBBase):
    pass


class UserInDB(UserInDBBase):
    hashed_password: str


# ---------------------------------------------------------------------------
# Public profile sent in login response
# ---------------------------------------------------------------------------

class UserPublic(BaseModel):
    """
    Public user profile — returned inside the Token response after login.
    Frontend expects:  { id, email, name, role, username, is_active }
    """
    id: int
    email: Optional[str] = None
    name: str
    role: str = "staff"
    username: Optional[str] = None
    full_name: Optional[str] = None
    is_active: bool = True
    roles: List[str] = []

    class Config:
        from_attributes = True

    # ------------------------------------------------------------------
    # Primary constructor — from the dict returned by auth service
    # ------------------------------------------------------------------
    @classmethod
    def from_user_dict(cls, user: dict) -> "UserPublic":
        """
        Build UserPublic from the plain dict returned by
        services/auth.py::authenticate_user() / get_user_by_id().

        Dict keys (current DB schema):
            id, username, email, full_name, role, is_active, is_superuser
        """
        user_id    = user["id"]
        email      = user.get("email", "")
        full_name  = user.get("full_name") or ""
        username   = user.get("username", "")
        role_raw   = user.get("role") or "staff"

        # Normalise role (DB stores "ADMIN", "admin", etc.)
        role = role_raw.lower() if role_raw else "staff"

        # Compute display name for the frontend's 'name' field
        name = full_name or username or email or f"User {user_id}"

        return cls(
            id=user_id,
            email=email,
            name=name,
            role=role,
            username=username,
            full_name=full_name or name,
            is_active=bool(user.get("is_active", True)),
            roles=[role],
        )

    # ------------------------------------------------------------------
    # Legacy constructor — from ORM object (kept for compatibility)
    # ------------------------------------------------------------------
    @classmethod
    def from_orm(cls, user) -> "UserPublic":
        """
        Build UserPublic from an ORM User object.
        Handles both the new auth_enhanced.User and the old simple User.
        """
        user_id   = getattr(user, "id", 0)
        email     = getattr(user, "email", "")
        username  = getattr(user, "username", None)
        full_name = getattr(user, "full_name", None)

        # New model: first_name + last_name
        first_name = getattr(user, "first_name", None)
        last_name  = getattr(user, "last_name", None)
        if not full_name and (first_name or last_name):
            full_name = f"{first_name or ''} {last_name or ''}".strip()

        name = full_name or username or email or f"User {user_id}"

        # Role resolution — handles both old (role str) and new (user_roles relation)
        role  = "staff"
        roles: List[str] = []

        if hasattr(user, "user_roles") and user.user_roles:
            for ur in user.user_roles:
                r = getattr(ur, "role", None)
                if r:
                    r_name = getattr(r, "code", None) or getattr(r, "name", None)
                    if r_name:
                        roles.append(r_name.lower())
            role = roles[0] if roles else "staff"
        elif hasattr(user, "role") and user.role:
            raw = user.role
            role = raw.value.lower() if hasattr(raw, "value") else str(raw).lower()
            roles = [role]

        # is_active — new model uses status enum, old model uses bool column
        if hasattr(user, "status"):
            from app.models.auth_enhanced import UserStatus
            is_active = (user.status == UserStatus.ACTIVE
                         and getattr(user, "deleted_at", None) is None)
        else:
            is_active = bool(getattr(user, "is_active", True))

        return cls(
            id=user_id,
            email=email,
            name=name,
            role=role,
            username=username,
            full_name=full_name or name,
            is_active=is_active,
            roles=roles,
        )
