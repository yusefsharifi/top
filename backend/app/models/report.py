"""
app/models/report.py  —  RE-EXPORT SHIM
Canonical definitions live in app.models.bi to avoid duplicate
SQLAlchemy mapper registrations.
"""
import enum

from app.models.bi import (
    ReportTemplate,
    ReportSchedule,
    ReportFrequency,
)
from app.db.base_class import Base
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, JSON, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func


class ReportType(enum.Enum):
    FINANCIAL = "financial"
    HR = "hr"
    SALES = "sales"
    INVENTORY = "inventory"
    CUSTOM = "custom"


class ReportStatus(enum.Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


class Report(Base):
    __tablename__ = "reports"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    report_type = Column(String(50))
    status = Column(String(50), default="pending")
    parameters = Column(JSON)
    result = Column(JSON)
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class ReportData(Base):
    __tablename__ = "report_data"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True)
    report_id = Column(Integer, ForeignKey("reports.id"))
    data = Column(JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class ReportExecution(Base):
    __tablename__ = "report_executions"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True)
    report_id = Column(Integer)
    status = Column(String(50))
    started_at = Column(DateTime(timezone=True))
    completed_at = Column(DateTime(timezone=True))
    error_message = Column(Text)


__all__ = [
    "Report", "ReportData", "ReportExecution",
    "ReportTemplate", "ReportSchedule", "ReportFrequency",
    "ReportType", "ReportStatus",
]
