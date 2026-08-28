# backend/app/models/crm.py
# Re-exports all CRM model classes from core/crm.py + adds missing stubs

from app.core.crm import (
    LeadStatus, ActivityType, ActivityStatus, TransactionType,
    PipelineStage, CampaignStatus, CampaignType,
    CRMLead as Lead, CRMActivity, CRMTransaction,
    CRMSalesPipeline, CRMCampaign as MarketingCampaign,
)

# Customer interaction models from models package
import enum as _enum

class InteractionType(str, _enum.Enum):
    CALL = 'call'
    EMAIL = 'email'
    MEETING = 'meeting'
    NOTE = 'note'
    SMS = 'sms'
    WHATSAPP = 'whatsapp'
    INSTAGRAM = 'instagram'
    TELEGRAM = 'telegram'

class InteractionDirection(str, _enum.Enum):
    INBOUND = 'inbound'
    OUTBOUND = 'outbound'

class SocialPlatform(str, _enum.Enum):
    INSTAGRAM = 'instagram'
    TELEGRAM = 'telegram'
    WHATSAPP = 'whatsapp'

class WorkflowTrigger(str, _enum.Enum):
    NEW_LEAD = 'new_lead'
    FIRST_PURCHASE = 'first_purchase'
    CHURN_RISK = 'churn_risk'
    CAMPAIGN_COMPLETE = 'campaign_complete'

# Stub ORM models for tables that aren't yet fully implemented
from app.db.base_class import Base
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import Integer, String, Text, Boolean, DateTime, Numeric, JSON, ForeignKey, func
from datetime import datetime
from decimal import Decimal
from typing import Optional

class CustomerTag(Base):
    __tablename__ = 'customer_tags'
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    name_fa: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    color: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    category: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_by_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey('users.id', ondelete='SET NULL'), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

class CustomerProfile(Base):
    __tablename__ = 'customer_profiles'
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    customer_id: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    segment: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    lifecycle_stage: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    lead_source: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    first_contact_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    engagement_score: Mapped[int] = mapped_column(Integer, default=0)
    churn_risk_score: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

class CustomerInteraction(Base):
    __tablename__ = 'customer_interactions'
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    customer_id: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    interaction_type: Mapped[str] = mapped_column(String(30), nullable=False)
    direction: Mapped[str] = mapped_column(String(20), nullable=False)
    content: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(30), default='pending')
    delivery_status: Mapped[Optional[str]] = mapped_column(String(30), nullable=True)
    external_platform: Mapped[Optional[str]] = mapped_column(String(30), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    created_by_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey('users.id', ondelete='SET NULL'), nullable=True)

class SocialMediaAccount(Base):
    __tablename__ = 'social_media_accounts'
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    platform: Mapped[str] = mapped_column(String(30), nullable=False)
    account_name: Mapped[str] = mapped_column(String(100), nullable=False)
    account_id: Mapped[str] = mapped_column(String(100), nullable=False)
    access_token_encrypted: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    refresh_token_encrypted: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    auto_reply_enabled: Mapped[bool] = mapped_column(Boolean, default=False)
    auto_reply_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    last_sync: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    created_by_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey('users.id', ondelete='SET NULL'), nullable=True)

class SMSTemplate(Base):
    __tablename__ = 'sms_templates'
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(50), nullable=False, unique=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    name_fa: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    content_fa: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    category: Mapped[str] = mapped_column(String(50), default='transactional')
    variables: Mapped[Optional[str]] = mapped_column(JSON, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    created_by_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey('users.id', ondelete='SET NULL'), nullable=True)

class AutomationWorkflow(Base):
    __tablename__ = 'automation_workflows'
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    trigger: Mapped[str] = mapped_column(String(50), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    created_by_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey('users.id', ondelete='SET NULL'), nullable=True)


class SMSProvider(str, _enum.Enum):
    KAVENEGAR = 'kavenegar'
    MELIPAYAMAK = 'melipayamak'
    TWILIO = 'twilio'
    MOCK = 'mock'

