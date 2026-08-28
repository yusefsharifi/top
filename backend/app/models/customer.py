# backend/app/models/customer.py
# Pure re-export shim — all Customer models come from models/sales.py
from app.models.sales import Customer, CustomerCategory
import enum as _enum

class CustomerType(str, _enum.Enum):
    INDIVIDUAL = 'individual'
    BUSINESS = 'business'
    VIP = 'vip'
    WHOLESALE = 'wholesale'

class CustomerStatus(str, _enum.Enum):
    ACTIVE = 'active'
    INACTIVE = 'inactive'
    BLOCKED = 'blocked'
    PENDING = 'pending'

# Stub classes for backward-compat (not DB-backed)
class CustomerContact: pass
class CustomerNote: pass
class CustomerActivity: pass
class CustomerSegment: pass
