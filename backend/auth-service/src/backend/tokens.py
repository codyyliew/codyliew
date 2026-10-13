import base64
import hashlib
from datetime import UTC, datetime, timedelta
from functools import lru_cache

import jwt
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey, Ed25519PublicKey
from cryptography.hazmat.primitives.serialization import (
    Encoding,
    PublicFormat,
    load_pem_private_key,
)

from backend.config import get_settings
from backend.models import Jwk, Jwks, UserOut

ALGORITHM = "EdDSA"


@lru_cache
def load_private_key(private_key_b64: str) -> Ed25519PrivateKey:
    key = load_pem_private_key(base64.b64decode(private_key_b64), password=None)
    if not isinstance(key, Ed25519PrivateKey):
        raise TypeError("JWT_PRIVATE_KEY_B64 must hold an Ed25519 private key")
    return key


def public_key_bytes(public_key: Ed25519PublicKey) -> bytes:
    return public_key.public_bytes(Encoding.Raw, PublicFormat.Raw)


def key_id(public_key: Ed25519PublicKey) -> str:
    return hashlib.sha256(public_key_bytes(public_key)).hexdigest()[:16]


def signing_key() -> Ed25519PrivateKey:
    return load_private_key(get_settings().jwt_private_key_b64)


def issue_access_token(user: UserOut) -> str:
    settings = get_settings()
    now = datetime.now(UTC)
    claims = {
        "iss": settings.jwt_issuer,
        "sub": str(user.id),
        "email": user.email,
        "roles": user.roles,
        "iat": now,
        "exp": now + timedelta(minutes=settings.access_ttl_minutes),
    }
    headers = {"kid": key_id(signing_key().public_key())}
    return jwt.encode(claims, signing_key(), algorithm=ALGORITHM, headers=headers)


def access_token_matches(token: str | None, user: UserOut) -> bool:
    if token is None:
        return False
    settings = get_settings()
    try:
        claims = jwt.decode(
            token,
            signing_key().public_key(),
            algorithms=[ALGORITHM],
            issuer=settings.jwt_issuer,
            options={"require": ["exp", "sub", "iss"]},
        )
    except jwt.PyJWTError:
        return False
    remaining = datetime.fromtimestamp(claims["exp"], UTC) - datetime.now(UTC)
    is_fresh = remaining > timedelta(minutes=settings.access_ttl_minutes) / 2
    return is_fresh and claims.get("roles") == user.roles and claims["sub"] == str(user.id)


def build_jwks() -> Jwks:
    public_key = signing_key().public_key()
    encoded = base64.urlsafe_b64encode(public_key_bytes(public_key)).rstrip(b"=").decode()
    key = Jwk(kty="OKP", crv="Ed25519", x=encoded, kid=key_id(public_key), use="sig", alg=ALGORITHM)
    return Jwks(keys=[key])
