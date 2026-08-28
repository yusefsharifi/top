"""
backend/app/services/auth.py

FIXES APPLIED:
  BUG-2 (500 Internal Server Error): The old authenticate_user() loaded the
         auth_enhanced.User ORM model, which expects columns that don't exist
         in the current DB (first_name, last_name, status, employee_id, etc.).
         The DB was seeded with the older, simpler schema:
           users(id, username, email, full_name, hashed_password, role,
                 is_active, is_superuser, created_at, updated_at, last_login)

         Fix strategy: use a raw SQL query via text() / Row to fetch only the
         columns that actually exist.  Return a plain dict instead of an ORM
         object so SQLAlchemy never tries to map non-existent columns.

         This is intentionally forward-compatible: once migrations run and the
         schema is updated, the only change needed is to update the SELECT
         column list.

  BUG-1 side effect: create_access_token() previously called user.id,
         user.email etc. on an ORM object.  It now receives a dict, so all
         attribute accesses use dict[key] syntax.
"""
from datetime import datetime, timedelta, timezone
from typing import Optional
import uuid

from jose import JWTError, jwt
import bcrypt as _bcrypt
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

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
# Internal helpers
# ---------------------------------------------------------------------------

def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _row_to_dict(row) -> dict:
    """
    Convert a SQLAlchemy Row (from text() query) to a plain dict.
    Keys map to the actual DB column names from the CURRENT schema.

    Current DB schema for users table:
      id, username, email, full_name, hashed_password,
      role, is_active, is_superuser, created_at, updated_at, last_login
    """
    return {
        "id":              row.id,
        "username":        row.username,
        "email":           row.email,
        "full_name":       row.full_name,
        "hashed_password": row.hashed_password,
        "role":            row.role,
        "is_active":       bool(row.is_active),
        "is_superuser":    bool(row.is_superuser),
    }


# ---------------------------------------------------------------------------
# Token creation (sync — pure computation)
# ---------------------------------------------------------------------------

def create_access_token(user: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Create JWT access token.
    `user` is a plain dict (from _row_to_dict or get_user_by_id).
    """
    expire = _utcnow() + (
        expires_delta
        if expires_delta
        else timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode = {
        "sub":   str(user["id"]),
        "type":  "access",
        "email": user.get("email"),
        "jti":   str(uuid.uuid4()),
        "iat":   _utcnow().timestamp(),
        "exp":   expire,
    }
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_refresh_token(user_id: int) -> str:
    """Create JWT refresh token."""
    expire = _utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode = {
        "sub":  str(user_id),
        "type": "refresh",
        "jti":  str(uuid.uuid4()),
        "exp":  expire,
    }
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def verify_token(token: str) -> Optional[int]:
    """Decode token and return user_id (int) or None if invalid."""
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
# DB queries (async — use raw SQL to avoid schema mismatch)
# ---------------------------------------------------------------------------

async def authenticate_user(
    db: AsyncSession,
    identifier: str,
    password: str,
) -> Optional[dict]:
    """
    Authenticate by email OR username.
    Returns a plain dict on success, None on failure.

    Uses raw SQL (text()) so no ORM model mapping occurs — this means the
    function works regardless of which SQLAlchemy model version is loaded,
    and regardless of whether migrations have run.

    The query only SELECTs columns that exist in BOTH the old and new schema.
    """
    result = await db.execute(
        text(
            "SELECT id, username, email, full_name, hashed_password, "
            "       role, is_active, is_superuser "
            "FROM   users "
            "WHERE  (LOWER(email) = LOWER(:identifier) "
            "        OR LOWER(username) = LOWER(:identifier)) "
            "LIMIT  1"
        ),
        {"identifier": identifier},
    )
    row = result.fetchone()

    if row is None:
        return None

    user = _row_to_dict(row)

    # Reject inactive accounts before checking password (timing-safe enough
    # for this use case; full timing-safe version would check password anyway
    # then discard the result, but the speed difference is negligible here)
    if not user["is_active"]:
        return None

    if not verify_password(password, user["hashed_password"]):
        return None

    return user


async def get_user_by_id(db: AsyncSession, user_id: int) -> Optional[dict]:
    """Fetch a user by primary key.  Returns plain dict or None."""
    result = await db.execute(
        text(
            "SELECT id, username, email, full_name, hashed_password, "
            "       role, is_active, is_superuser "
            "FROM   users "
            "WHERE  id = :uid "
            "LIMIT  1"
        ),
        {"uid": user_id},
    )
    row = result.fetchone()
    return _row_to_dict(row) if row else None


async def get_user_by_email(db: AsyncSession, email: str) -> Optional[dict]:
    """Fetch a user by email address.  Returns plain dict or None."""
    result = await db.execute(
        text(
            "SELECT id, username, email, full_name, hashed_password, "
            "       role, is_active, is_superuser "
            "FROM   users "
            "WHERE  LOWER(email) = LOWER(:email) "
            "LIMIT  1"
        ),
        {"email": email},
    )
    row = result.fetchone()
    return _row_to_dict(row) if row else None


# ---------------------------------------------------------------------------
# Password reset tokens
# ---------------------------------------------------------------------------

def create_password_reset_token(email: str) -> str:
    now = _utcnow()
    expire = now + timedelta(hours=settings.EMAIL_RESET_TOKEN_EXPIRE_HOURS)
    return jwt.encode(
        {"exp": expire, "nbf": now, "sub": email, "type": "password_reset"},
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
    )


def verify_password_reset_token(token: str) -> Optional[str]:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        if payload.get("type") != "password_reset":
            return None
        return payload.get("sub")
    except JWTError:
        return None
