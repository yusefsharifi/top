# backend/app/utils/schemas.py
from typing import Any, Optional, Generic, TypeVar
from pydantic import BaseModel

T = TypeVar('T')

class Response(BaseModel):
    success: bool = True
    message: str = ''
    data: Optional[Any] = None
    
class PaginatedResponse(BaseModel):
    success: bool = True
    total: int = 0
    page: int = 1
    per_page: int = 20
    data: list = []
