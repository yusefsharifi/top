"""
Messages Module - Pydantic v2 Schemas
TOP WorX ERP System
"""
from __future__ import annotations

from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, Field

_ro = ConfigDict(from_attributes=True)


class ConversationCreate(BaseModel):
    title: Optional[str] = None
    is_group: bool = False
    participant_ids: list[int] = Field(..., min_length=1)


class ConversationResponse(BaseModel):
    model_config = _ro
    id: int
    title: Optional[str] = None
    is_group: bool
    participant_ids: Optional[list] = None
    last_message_at: Optional[datetime] = None
    is_active: bool
    created_at: datetime
    created_by: Optional[int] = None


class MessageCreate(BaseModel):
    body: str = Field(..., min_length=1)


class MessageResponse(BaseModel):
    model_config = _ro
    id: int
    conversation_id: int
    sender_id: Optional[int] = None
    body: str
    is_read: bool
    created_at: datetime


class UnreadCountResponse(BaseModel):
    unread_count: int
