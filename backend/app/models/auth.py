# backend/app/models/auth.py
# Compatibility shim — re-exports from auth_enhanced.
from app.models.auth_enhanced import *
from app.models.auth_enhanced import (
    User, Role, Permission, RolePermission, UserRole, UserSession,
    UserPermissionOverride, PasswordHistory, UserInvitation, AuditLog,
    UserStatus, DeviceType, PermissionCategory, RoleType, DataScope,
    AuditAction, AuditStatus, Theme,
)
