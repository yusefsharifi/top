"""
Notifications Module - Pydantic v2 Schemas
TOP WorX ERP System
"""
from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models.notifications import NotificationType

_ro = ConfigDict(from_attributes=True)


class NotificationResponse(BaseModel):
    model_config = _ro
    id: int
    user_id: int
    type: NotificationType
    title: str
    message: str
    is_read: bool
    related_module: Optional[str] = None
    related_id: Optional[int] = None
    created_at: datetime


class NotificationSend(BaseModel):
    user_id: int
    type: NotificationType = NotificationType.INFO
    title: str = Field(..., min_length=1, max_length=300)
    message: str = Field(..., min_length=1)
    related_module: Optional[str] = None
    related_id: Optional[int] = None


class PreferenceResponse(BaseModel):
    model_config = _ro
    id: int
    user_id: int
    channel: str
    event_type: str
    is_enabled: bool
    updated_at: datetime


class PreferenceUpdate(BaseModel):
    channel: str = Field(..., min_length=1, max_length=50)
    event_type: str = Field(..., min_length=1, max_length=100)
    is_enabled: bool
