"""
Calendar Module - Pydantic v2 Schemas
TOP WorX ERP System
"""
from __future__ import annotations

from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models.calendar import EventType, RelatedModule

_ro = ConfigDict(from_attributes=True)


class EventBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=300)
    description: Optional[str] = None
    start_time: datetime
    end_time: Optional[datetime] = None
    all_day: bool = False
    event_type: EventType = EventType.MEETING
    related_module: Optional[RelatedModule] = None
    related_id: Optional[int] = None
    attendees: Optional[list[Any]] = None


class EventCreate(EventBase):
    pass


class EventUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=300)
    description: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    all_day: Optional[bool] = None
    event_type: Optional[EventType] = None
    related_module: Optional[RelatedModule] = None
    related_id: Optional[int] = None
    attendees: Optional[list[Any]] = None
    is_active: Optional[bool] = None


class EventResponse(EventBase):
    model_config = _ro
    id: int
    created_by: Optional[int] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime


class EventTypeItem(BaseModel):
    value: str
    label: str
