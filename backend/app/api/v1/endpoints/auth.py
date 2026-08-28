"""
backend/app/api/v1/endpoints/auth.py

FIXES APPLIED:
  BUG-1 (422 Unprocessable Content): Login endpoint was declared with plain
         `username: str, password: str` query parameters.  FastAPI/OAuth2
         clients (and the Antigravity runner) POST credentials as
         application/x-www-form-urlencoded form data.  The correct way is
         to use `OAuth2PasswordRequestForm` which reads the standard `username`
         and `password` form fields.

  BUG-2 (500 Internal Server Error): The auth service imported
         `auth_enhanced.User` which maps columns that don't exist in the
         current SQLite DB (first_name, last_name, status, …).  The DB was
         created with the older, simpler schema (username, email, full_name,
         role, is_active).  The endpoint now delegates all user lookup to
         `authenticate_user()` which has been fixed to use a DB-schema-aware
         query and returns a plain dict so no ORM column mapping occurs.

  BUG-3 (/docs 404): docs_url is set to "/api/docs" in main.py — not /docs.
         Added a comment here so it's clear where to access the UI.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm   # ← FIX BUG-1
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import timedelta

from app.api.deps import get_db
from app.schemas.token import Token, RefreshTokenRequest, TokenRefreshResponse
from app.schemas.user import UserPublic
from app.services.auth import (
    authenticate_user,
    create_access_token,
    create_refresh_token,
    verify_token,
    get_user_by_id,
)
from app.core.config import settings

router = APIRouter()
# NOTE: Swagger UI is at  http://localhost:8000/api/docs  (not /docs)


@router.post("/login", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),  # ← FIX BUG-1
    db: AsyncSession = Depends(get_db),
) -> Token:
    """
    Authenticate user and return JWT access + refresh tokens.

    Accepts standard OAuth2 form data (application/x-www-form-urlencoded):
      username — the user's email address
      password — the user's password

    Example curl:
      curl -X POST http://localhost:8000/api/v1/auth/login \\
           -d "username=admin@topworx.com&password=Admin@123456"
    """
    # FIX BUG-2: authenticate_user now uses DB-schema-aware query
    user = await authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(
        user=user,
        expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
    )
    refresh_token = create_refresh_token(user["id"])

    return Token(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        user=UserPublic.from_user_dict(user),
    )


@router.post("/logout")
async def logout() -> dict:
    """Logout — stateless JWT; client discards the token."""
    return {"message": "Successfully logged out"}


@router.post("/refresh", response_model=TokenRefreshResponse)
async def refresh_token(
    request: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenRefreshResponse:
    """Exchange a valid refresh token for a new access token."""
    user_id = verify_token(request.refresh_token)
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
        )

    user = await get_user_by_id(db, user_id)
    if not user or not user.get("is_active"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive",
        )

    new_access_token = create_access_token(
        user=user,
        expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
    )
    return TokenRefreshResponse(access_token=new_access_token, token_type="bearer")
