"""
backend/app/services/auth.py
Authentication service — async-compatible, aligned with auth_enhanced.User model.

- authenticate_user() is now async (queries via AsyncSession)
- User model is auth_enhanced.User (email-based, no username column)
- All token functions are synchronous (pure computation, no I/O)
"""
from datetime import datetime, timedelta, timezone
from typing import Optional

from jose import JWTError, jwt
import bcrypt as _bcrypt
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
import uuid

from app.core.config import settings


# ---------------------------------------------------------------------------
# Password helpers
# ---------------------------------------------------------------------------

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return _bcrypt.checkpw(
            plain_password.encode("utf-8"),
            hashed_password.encode("utf-8"),
        )
    except Exception:
        return False


def get_password_hash(password: str) -> str:
    return _bcrypt.hashpw(password.encode("utf-8"), _bcrypt.gensalt()).decode("utf-8")


# ---------------------------------------------------------------------------
# Token creation (sync — pure computation)
# ---------------------------------------------------------------------------

def _utcnow() -> datetime:
    """Return timezone-aware UTC datetime (replaces deprecated utcnow)."""
    return datetime.now(timezone.utc)


def create_access_token(user, expires_delta: Optional[timedelta] = None) -> str:
    """
    Create JWT access token.  'sub' holds str(user_id).
    Accepts either a plain dict (from authenticate_user) or an ORM User object.
    """
    expire = _utcnow() + (
        expires_delta
        if expires_delta
        else timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    # Support both dict and ORM object
    user_id = user["id"] if isinstance(user, dict) else user.id
    email   = user.get("email") if isinstance(user, dict) else getattr(user, "email", None)
    to_encode = {
        "sub": str(user_id),
        "type": "access",
        "email": email,
        "jti": str(uuid.uuid4()),
        "iat": _utcnow().timestamp(),
        "exp": expire,
    }
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)



def create_refresh_token(user_id: int) -> str:
    """Create JWT refresh token."""
    expire = _utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode = {
        "sub": str(user_id),
        "type": "refresh",
        "jti": str(uuid.uuid4()),
        "exp": expire,
    }
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def verify_token(token: str) -> Optional[int]:
    """
    Decode token and return user_id (int) or None if invalid.
    Accepts both access and refresh token types.
    """
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        token_type = payload.get("type", "access")
        if token_type not in ("access", "refresh"):
            return None
        sub = payload.get("sub")
        if sub is None:
            return None
        return int(sub)
    except (JWTError, ValueError):
        return None


# ---------------------------------------------------------------------------
# User authentication (async — requires DB)
# ---------------------------------------------------------------------------

async def authenticate_user(db: AsyncSession, identifier: str, password: str):
    """
    Authenticate by email (primary) or username (fallback).
    Returns a plain dict with user data (NOT an ORM object) to avoid
    lazy-load / greenlet issues outside the async context.
    """
    from app.models.auth_enhanced import User, UserStatus

    result = await db.execute(select(User).where(User.email == identifier))
    user = result.scalar_one_or_none()

    if user is None:
        return None

    if not verify_password(password, user.hashed_password):
        return None

    # Extract all needed fields eagerly while still in async context
    first_name = getattr(user, "first_name", None) or ""
    last_name  = getattr(user, "last_name", None) or ""
    full_name  = f"{first_name} {last_name}".strip() or getattr(user, "username", "")

    return {
        "id":           user.id,
        "email":        user.email,
        "username":     getattr(user, "username", None),
        "full_name":    full_name,
        "first_name":   first_name,
        "last_name":    last_name,
        "is_active":    getattr(user, "status", None) == UserStatus.ACTIVE,
        "is_superuser": getattr(user, "is_superuser", False),
        "role":         "super_admin" if getattr(user, "is_superuser", False) else "staff",
    }


def create_password_reset_token(email: str) -> str:
    """Create a time-limited password-reset token (email in sub)."""
    now = _utcnow()
    expire = now + timedelta(hours=settings.EMAIL_RESET_TOKEN_EXPIRE_HOURS)
    return jwt.encode(
        {"exp": expire, "nbf": now, "sub": email, "type": "password_reset"},
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
    )


def verify_password_reset_token(token: str) -> Optional[str]:
    """Verify reset token and return email, or None if invalid."""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        if payload.get("type") != "password_reset":
            return None
        return payload.get("sub")
    except JWTError:
        return None



def update_last_login(db, user) -> None:
    """Update last_login timestamp (sync, for legacy scripts)."""
    user.last_login_at = _utcnow()
    db.commit()


async def get_user_by_id(db: AsyncSession, user_id: int):
    """Fetch a user by primary key. Returns plain dict or None."""
    from app.models.auth_enhanced import User, UserStatus
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if user is None:
        return None
    first_name = getattr(user, "first_name", None) or ""
    last_name  = getattr(user, "last_name", None) or ""
    full_name  = f"{first_name} {last_name}".strip() or getattr(user, "username", "")
    return {
        "id":           user.id,
        "email":        user.email,
        "username":     getattr(user, "username", None),
        "full_name":    full_name,
        "is_active":    getattr(user, "status", None) == UserStatus.ACTIVE,
        "is_superuser": getattr(user, "is_superuser", False),
        "role":         "super_admin" if getattr(user, "is_superuser", False) else "staff",
    }