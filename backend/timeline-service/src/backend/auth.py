from typing import Annotated

import httpx
from fastapi import Depends, HTTPException, Request

from backend.config import get_settings
from backend.models import UserOut

ADMIN_ROLE = "admin"
VIEWER_ROLES = frozenset({"friend", ADMIN_ROLE})
AUTH_TIMEOUT_SECONDS = 5


def current_user(request: Request) -> UserOut:
    cookie = request.headers.get("cookie")
    if cookie is None:
        raise HTTPException(status_code=401, detail="not authenticated")
    try:
        response = httpx.get(
            f"{get_settings().auth_internal_url}/auth/me",
            headers={"cookie": cookie},
            timeout=AUTH_TIMEOUT_SECONDS,
        )
    except httpx.HTTPError:
        raise HTTPException(status_code=502, detail="auth service unavailable") from None
    if response.status_code != httpx.codes.OK:
        raise HTTPException(status_code=401, detail="not authenticated")
    return UserOut.model_validate(response.json())


def require_viewer(user: Annotated[UserOut, Depends(current_user)]) -> UserOut:
    if user.role not in VIEWER_ROLES:
        raise HTTPException(status_code=403, detail="forbidden")
    return user


def require_admin(user: Annotated[UserOut, Depends(current_user)]) -> UserOut:
    if user.role != ADMIN_ROLE:
        raise HTTPException(status_code=403, detail="forbidden")
    return user


def require_trusted_origin(request: Request) -> None:
    origin = request.headers.get("origin")
    if origin is not None and origin != get_settings().trusted_origin:
        raise HTTPException(status_code=403, detail="untrusted origin")
