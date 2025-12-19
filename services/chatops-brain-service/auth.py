"""
Authentication & Authorization
"""

import os
from fastapi import HTTPException, Header
from jose import jwt, JWTError
from typing import Optional, Dict


JWT_SECRET = os.getenv("JWT_SECRET", "your-secret-key")
JWT_ALGORITHM = "HS256"


async def verify_token(authorization: str = Header(None)) -> Dict:
    """
    Verify JWT token from Authorization header
    """
    if not authorization:
        raise HTTPException(status_code=401, detail="Missing authorization header")

    try:
        # Extract token from "Bearer <token>"
        if authorization.startswith("Bearer "):
            token = authorization.split(" ")[1]
        else:
            token = authorization

        # Decode JWT
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])

        return payload

    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def get_current_user(authorization: Optional[str] = Header(None)) -> Dict:
    """
    Get current user from token
    """
    if not authorization:
        # For development, return mock user
        if os.getenv("ENVIRONMENT") == "development":
            return {
                "id": "dev-user",
                "role": "owner",
                "agency_id": "dev-agency"
            }
        raise HTTPException(status_code=401, detail="Unauthorized")

    payload = await verify_token(authorization)

    return {
        "id": payload.get("sub"),
        "role": payload.get("role", "analyst"),
        "agency_id": payload.get("agency_id")
    }
