"""
Settings Module - Pydantic v2 Schemas
TOP WorX ERP System
"""
from __future__ import annotations

from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict

from app.models.settings import SettingCategory, SettingDataType

_ro = ConfigDict(from_attributes=True)


class SettingResponse(BaseModel):
    model_config = _ro
    id: int
    category: SettingCategory
    key: str
    value: Optional[str] = None
    data_type: SettingDataType
    is_encrypted: bool
    description: Optional[str] = None
    last_modified_by: Optional[int] = None
    updated_at: datetime


class SettingUpdate(BaseModel):
    value: Optional[str] = None
    description: Optional[str] = None


class BackupJobResponse(BaseModel):
    model_config = _ro
    id: int
    status: str
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    file_path: Optional[str] = None
    error_message: Optional[str] = None
    triggered_by: Optional[int] = None
    created_at: datetime
