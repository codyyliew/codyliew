from functools import lru_cache

import jwt
from fastapi import HTTPException, Request
from jwt import PyJWKClient

from backend.config import get_settings
from backend.models import CurrentUser

ACCESS_COOKIE = "access"
ALGORITHM = "EdDSA"


@lru_cache
def jwks_client(jwks_url: str) -> PyJWKClient:
    return PyJWKClient(jwks_url)


def signing_key_for(token: str) -> jwt.PyJWK:
    jwks_url = f"{get_settings().auth_internal_url}/.well-known/jwks.json"
    return jwks_client(jwks_url).get_signing_key_from_jwt(token)


def current_user(request: Request) -> CurrentUser:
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
    return CurrentUser(id=claims["sub"])


def require_trusted_origin(request: Request) -> None:
    origin = request.headers.get("origin")
    if origin is not None and origin != get_settings().trusted_origin:
        raise HTTPException(status_code=403, detail="untrusted origin")
