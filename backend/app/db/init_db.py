"""
backend/app/db/init_db.py
Database initialisation helper — uses sync engine for first-run setup.
Aligned with auth_enhanced.User model (email-based, no username column).
"""
from sqlalchemy.orm import Session

from app.db.base_class import Base
from app.core.config import settings
from app.models.auth_enhanced import User, UserStatus
from app.services.auth import get_password_hash


def init_db(db: Session) -> None:
    """Create all tables and seed the default admin user if missing."""
    try:
        Base.metadata.create_all(bind=db.get_bind())

        admin = db.query(User).filter(User.email == "admin@topworx.com").first()
        if not admin:
            admin = User(
                email="admin@topworx.com",
                first_name="System",
                last_name="Administrator",
                hashed_password=get_password_hash("ChangeMe!2024#"),
                status=UserStatus.ACTIVE,
            )
            db.add(admin)
            db.commit()
            db.refresh(admin)
            print("Created default admin user: admin@topworx.com")

    except Exception as exc:
        print(f"Error initialising database: {exc}")
        raise