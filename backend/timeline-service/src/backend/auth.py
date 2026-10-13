from functools import lru_cache
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException, Request
from jwt import PyJWKClient

from backend.config import get_settings
from backend.models import UserOut

ACCESS_COOKIE = "access"
APP_NAME = "timeline"
ADMIN_ROLE = "admin"
VIEWER_ROLES = frozenset({"friend", ADMIN_ROLE})
ALGORITHM = "EdDSA"


@lru_cache
def jwks_client(jwks_url: str) -> PyJWKClient:
    return PyJWKClient(jwks_url)


def signing_key_for(token: str) -> jwt.PyJWK:
    jwks_url = f"{get_settings().auth_internal_url}/.well-known/jwks.json"
    return jwks_client(jwks_url).get_signing_key_from_jwt(token)


def current_user(request: Request) -> UserOut:
    token = request.cookies.get(ACCESS_COOKIE)
    if token is None:
        raise HTTPException(status_code=401, detail="not authenticated")
    try:
        claims = jwt.decode(
            token,
            signing_key_for(token).key,
            algorithms=[ALGORITHM],
            issuer=get_settings().jwt_issuer,
            options={"require": ["exp", "sub", "iss"]},
        )
    except jwt.PyJWKClientConnectionError:
        raise HTTPException(status_code=502, detail="auth service unavailable") from None
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="not authenticated") from None
    return UserOut(id=claims["sub"], email=claims["email"], roles=claims["roles"])


def role_in_app(user: UserOut) -> str | None:
    return user.roles.get(APP_NAME)


def require_viewer(user: Annotated[UserOut, Depends(current_user)]) -> UserOut:
    if role_in_app(user) not in VIEWER_ROLES:
        raise HTTPException(status_code=403, detail="forbidden")
    return user


def require_admin(user: Annotated[UserOut, Depends(current_user)]) -> UserOut:
    if role_in_app(user) != ADMIN_ROLE:
        raise HTTPException(status_code=403, detail="forbidden")
    return user


def require_trusted_origin(request: Request) -> None:
    origin = request.headers.get("origin")
    if origin is not None and origin != get_settings().trusted_origin:
        raise HTTPException(status_code=403, detail="untrusted origin")
