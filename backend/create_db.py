"""
Standalone DB setup script -- run from backend/ directory.
Creates all tables and seeds the super-admin user.

Usage:
    python create_db.py
"""
import os, sys

# Force localhost before importing anything that reads config
os.environ.setdefault("POSTGRES_SERVER", "localhost")
os.environ.setdefault("POSTGRES_USER", "postgres")
os.environ.setdefault("POSTGRES_PASSWORD", "postgres")
os.environ.setdefault("POSTGRES_DB", "topworx")
os.environ.setdefault("POSTGRES_PORT", "5432")
os.environ.setdefault("SECRET_KEY", "b2jmirI0SXFZvpi3GAHZjwwTLj0sxvgoEPhYkB6Fca8cfZFp7GaUVML3I1MqRs9l")

sys.path.insert(0, os.path.dirname(__file__))

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

DB_URL = "postgresql://postgres:postgres@localhost:5432/topworx"
engine = create_engine(DB_URL, pool_pre_ping=True)
Session = sessionmaker(bind=engine)

# -- 1. Import all ORM models so metadata is populated ----------------------
print("Importing models...")
from app.db.base_class import Base
import app.models.auth_enhanced as _auth
import app.models.finance as _finance
import app.models.inventory as _inventory
import app.models.sales as _sales
import app.models.hr as _hr
import app.models.procurement as _proc
import app.models.bi as _bi
import app.models.hse as _hse
try:
    import app.models.crm as _crm
except Exception as e:
    print(f"  WARN: crm models skipped: {e}")
try:
    import app.models.support as _sup
except Exception as e:
    print(f"  WARN: support models skipped: {e}")

# -- 2. Create all tables (with FK-cycle tolerance) -------------------------
print("Creating tables...")

# Patch unresolvable foreign keys to use_alter so create_all can proceed
for table in Base.metadata.tables.values():
    for fk_constraint in list(table.foreign_key_constraints):
        for fk in fk_constraint.elements:
            try:
                _ = fk.column  # force resolution
            except Exception:
                fk_constraint.use_alter = True  # defer FK creation

with engine.begin() as conn:
    try:
        Base.metadata.create_all(bind=conn, checkfirst=True)
        print("  OK: All tables created in one pass.")
    except Exception as e1:
        print(f"  WARN: Full create_all failed ({type(e1).__name__}). Retrying table-by-table...")
        created = 0
        skipped = 0
        for table in Base.metadata.sorted_tables:
            try:
                table.create(bind=conn, checkfirst=True)
                created += 1
            except Exception as e2:
                skipped += 1
        print(f"  OK: {created} tables created, {skipped} skipped.")

print(f"  OK: {len(Base.metadata.tables)} tables in metadata.")

# -- 3. Create super-admin user ---------------------------------------------
print("Creating admin user...")
import bcrypt as _bcrypt
from app.models.auth_enhanced import (
    User, Role, UserRole,
    UserStatus, RoleType, DataScope
)

ADMIN_EMAIL    = "admin@topworx.local"
ADMIN_PASSWORD = "Admin@123456"
ADMIN_HASH     = _bcrypt.hashpw(ADMIN_PASSWORD.encode("utf-8"), _bcrypt.gensalt()).decode("utf-8")

with Session() as db:
    # Check/create super-admin role
    role = db.query(Role).filter(Role.name == "super_admin").first()
    if not role:
        role = Role(
            name="super_admin",
            display_name="Super Administrator",
            role_type=RoleType.SYSTEM,
            description="Full system access",
            data_scope=DataScope.ALL,
            is_system_role=True,
            is_active=True,
        )
        db.add(role)
        db.flush()
        print(f"  Role 'super_admin' created (id={role.id})")
    else:
        print(f"  Role 'super_admin' already exists (id={role.id})")

    # Check/create admin user
    user = db.query(User).filter(User.email == ADMIN_EMAIL).first()
    if not user:
        user = User(
            email=ADMIN_EMAIL,
            username="admin",
            first_name="Super",
            last_name="Admin",
            hashed_password=ADMIN_HASH,
            status=UserStatus.ACTIVE,
            is_superuser=True,
            is_verified=True,
            is_active=True,
        )
        db.add(user)
        db.flush()
        print(f"  User '{ADMIN_EMAIL}' created (id={user.id})")
    else:
        print(f"  User '{ADMIN_EMAIL}' already exists (id={user.id})")
        user.hashed_password = ADMIN_HASH
        user.is_superuser = True
        user.is_active = True
        user.status = UserStatus.ACTIVE

    # Assign role if not already
    existing_ur = db.query(UserRole).filter(
        UserRole.user_id == user.id,
        UserRole.role_id == role.id,
    ).first()
    if not existing_ur:
        ur = UserRole(user_id=user.id, role_id=role.id, is_active=True)
        db.add(ur)
        print("  Role assigned to admin user")

    db.commit()

print()
print("=" * 60)
print("DATABASE SETUP COMPLETE")
print("=" * 60)
print(f"  Admin Email    : {ADMIN_EMAIL}")
print(f"  Admin Password : {ADMIN_PASSWORD}")
print(f"  Database       : postgresql://localhost:5432/topworx")
print("=" * 60)
