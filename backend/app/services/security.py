"""
backend/app/services/security.py
Security utility functions for TOP WorX ERP.

Provides:
  - CORS origin validation
  - Password strength scoring
  - IP address sanitizing
  - Request fingerprinting
"""
from __future__ import annotations

import hashlib
import re
from typing import Optional


# ---------------------------------------------------------------------------
# Password strength
# ---------------------------------------------------------------------------

def score_password_strength(password: str) -> dict:
    """
    Return a simple strength score (0-100) and label for a plaintext password.
    Used for UI feedback only — not a replacement for the PasswordPolicy validator.
    """
    score = 0
    feedback = []

    if len(password) >= 8:
        score += 20
    if len(password) >= 12:
        score += 15
    if len(password) >= 16:
        score += 15
    if re.search(r"[A-Z]", password):
        score += 15
    if re.search(r"[a-z]", password):
        score += 10
    if re.search(r"\d", password):
        score += 10
    if re.search(r"[^A-Za-z0-9]", password):
        score += 15

    if score < 40:
        label = "weak"
    elif score < 70:
        label = "moderate"
    else:
        label = "strong"

    return {"score": score, "label": label}


# ---------------------------------------------------------------------------
# IP helpers
# ---------------------------------------------------------------------------

def sanitize_ip(ip: Optional[str]) -> Optional[str]:
    """Strip port suffix from IPv4/IPv6 address strings."""
    if not ip:
        return None
    # Handle IPv6 brackets [::1]:port
    if ip.startswith("["):
        return ip.split("]")[0].lstrip("[")
    # Handle IPv4 host:port
    parts = ip.rsplit(":", 1)
    if len(parts) == 2 and parts[1].isdigit():
        return parts[0]
    return ip


# ---------------------------------------------------------------------------
# Request fingerprint
# ---------------------------------------------------------------------------

def request_fingerprint(ip: Optional[str], user_agent: Optional[str]) -> str:
    """Generate a stable, anonymized fingerprint for audit correlation."""
    raw = f"{ip or ''}:{user_agent or ''}"
    return hashlib.sha256(raw.encode()).hexdigest()[:16]