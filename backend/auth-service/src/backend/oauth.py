import base64
import hashlib
import secrets
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import asdict, dataclass
from datetime import UTC, datetime, timedelta
from functools import lru_cache
from typing import Protocol

import jwt
from fastapi import HTTPException, Response
from pydantic import ValidationError

from backend.config import Settings, get_settings
from backend.models import GoogleIdTokenClaims, GoogleTokenResponse
from backend.tokens import ALGORITHM, signing_key

GOOGLE_PROVIDER = "google"
GOOGLE_AUTHORIZE_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs"
GOOGLE_ISSUERS = ("https://accounts.google.com", "accounts.google.com")
GOOGLE_ID_TOKEN_ALGORITHM = "RS256"
ATTEMPT_COOKIE = "google_login"
ATTEMPT_COOKIE_PATH = "/auth/google"
ATTEMPT_AUDIENCE = "google-login-attempt"
ATTEMPT_TTL = timedelta(minutes=10)
HTTP_TIMEOUT_SECONDS = 10


class OAuthError(Exception):
    pass


@dataclass(frozen=True)
class LoginAttempt:
    state: str
    nonce: str
    code_verifier: str
    next_url: str


@dataclass(frozen=True)
class ProviderIdentity:
    subject: str
    email: str


@dataclass(frozen=True)
class GoogleClient:
    client_id: str
    client_secret: str
    redirect_uri: str


class IdentityProvider(Protocol):
    def build_authorization_url(self, attempt: LoginAttempt) -> str: ...

    def fetch_identity(self, code: str, attempt: LoginAttempt) -> ProviderIdentity: ...


def start_attempt(next_url: str) -> LoginAttempt:
    return LoginAttempt(
        state=secrets.token_urlsafe(32),
        nonce=secrets.token_urlsafe(32),
        code_verifier=secrets.token_urlsafe(64),
        next_url=next_url,
    )


def compute_code_challenge(code_verifier: str) -> str:
    digest = hashlib.sha256(code_verifier.encode()).digest()
    return base64.urlsafe_b64encode(digest).rstrip(b"=").decode()


def seal_attempt(attempt: LoginAttempt) -> str:
    claims = asdict(attempt) | {"aud": ATTEMPT_AUDIENCE, "exp": datetime.now(UTC) + ATTEMPT_TTL}
    return jwt.encode(claims, signing_key(), algorithm=ALGORITHM)


def open_attempt(sealed: str | None, state: str | None) -> LoginAttempt:
    if sealed is None or state is None:
        raise OAuthError("missing login attempt or state")
    try:
        claims = jwt.decode(
            sealed, signing_key().public_key(), algorithms=[ALGORITHM], audience=ATTEMPT_AUDIENCE
        )
    except jwt.PyJWTError as error:
        raise OAuthError("invalid login attempt") from error
    attempt = LoginAttempt(
        state=claims["state"],
        nonce=claims["nonce"],
        code_verifier=claims["code_verifier"],
        next_url=claims["next_url"],
    )
    if not secrets.compare_digest(attempt.state, state):
        raise OAuthError("state mismatch")
    return attempt


def set_attempt_cookie(response: Response, attempt: LoginAttempt) -> None:
    response.set_cookie(
        ATTEMPT_COOKIE,
        seal_attempt(attempt),
        max_age=int(ATTEMPT_TTL.total_seconds()),
        path=ATTEMPT_COOKIE_PATH,
        httponly=True,
        secure=get_settings().cookie_secure,
        samesite="lax",
    )


def clear_attempt_cookie(response: Response) -> None:
    response.delete_cookie(ATTEMPT_COOKIE, path=ATTEMPT_COOKIE_PATH)


def is_trusted_host(hostname: str | None, settings: Settings) -> bool:
    trusted_hosts = {urllib.parse.urlsplit(settings.trusted_origin).hostname}
    domain = (settings.cookie_domain or "").lstrip(".")
    if hostname is None:
        return False
    return hostname in trusted_hosts or (domain != "" and hostname.endswith(f".{domain}"))


def resolve_next_url(next_url: str | None, settings: Settings) -> str:
    default_url = f"{settings.trusted_origin}/"
    if not next_url or "\\" in next_url or any(ord(char) < 0x21 for char in next_url):
        return default_url
    if next_url.startswith("/") and not next_url.startswith("//"):
        return f"{settings.trusted_origin}{next_url}"
    target = urllib.parse.urlsplit(next_url)
    is_web_url = target.scheme in ("http", "https")
    return next_url if is_web_url and is_trusted_host(target.hostname, settings) else default_url


def exchange_code(client: GoogleClient, code: str, code_verifier: str) -> str:
    form = urllib.parse.urlencode(
        {
            "client_id": client.client_id,
            "client_secret": client.client_secret,
            "redirect_uri": client.redirect_uri,
            "grant_type": "authorization_code",
            "code": code,
            "code_verifier": code_verifier,
        }
    ).encode()
    request = urllib.request.Request(GOOGLE_TOKEN_URL, data=form, method="POST")
    try:
        with urllib.request.urlopen(request, timeout=HTTP_TIMEOUT_SECONDS) as response:
            return GoogleTokenResponse.model_validate_json(response.read()).id_token
    except (urllib.error.URLError, TimeoutError, ValidationError) as error:
        raise OAuthError("google token exchange failed") from error


@lru_cache
def get_google_jwks_client() -> jwt.PyJWKClient:
    return jwt.PyJWKClient(GOOGLE_JWKS_URL, timeout=HTTP_TIMEOUT_SECONDS)


def fetch_google_signing_key(id_token: str) -> jwt.PyJWK:
    try:
        return get_google_jwks_client().get_signing_key_from_jwt(id_token)
    except jwt.PyJWTError as error:
        raise OAuthError("google signing key unavailable") from error


def verify_id_token(id_token: str, key: jwt.PyJWK, client_id: str, nonce: str) -> ProviderIdentity:
    try:
        raw_claims = jwt.decode(
            id_token,
            key,
            algorithms=[GOOGLE_ID_TOKEN_ALGORITHM],
            audience=client_id,
            issuer=GOOGLE_ISSUERS,
            options={"require": ["exp", "iat", "iss", "aud", "sub"]},
        )
        claims = GoogleIdTokenClaims.model_validate(raw_claims)
    except (jwt.PyJWTError, ValidationError) as error:
        raise OAuthError("invalid google id token") from error
    if not secrets.compare_digest(claims.nonce, nonce):
        raise OAuthError("nonce mismatch")
    if not claims.email_verified:
        raise OAuthError("google email is not verified")
    return ProviderIdentity(subject=claims.sub, email=claims.email.lower())


class GoogleIdentityProvider:
    def __init__(self, client: GoogleClient) -> None:
        self.client = client

    def build_authorization_url(self, attempt: LoginAttempt) -> str:
        query = {
            "client_id": self.client.client_id,
            "redirect_uri": self.client.redirect_uri,
            "response_type": "code",
            "scope": "openid email",
            "state": attempt.state,
            "nonce": attempt.nonce,
            "code_challenge": compute_code_challenge(attempt.code_verifier),
            "code_challenge_method": "S256",
            "prompt": "select_account",
        }
        return f"{GOOGLE_AUTHORIZE_URL}?{urllib.parse.urlencode(query)}"

    def fetch_identity(self, code: str, attempt: LoginAttempt) -> ProviderIdentity:
        id_token = exchange_code(self.client, code, attempt.code_verifier)
        key = fetch_google_signing_key(id_token)
        return verify_id_token(id_token, key, self.client.client_id, attempt.nonce)


def get_identity_provider() -> IdentityProvider:
    settings = get_settings()
    client_id = settings.google_client_id
    client_secret = settings.google_client_secret
    redirect_uri = settings.google_redirect_uri
    if not (client_id and client_secret and redirect_uri):
        raise HTTPException(status_code=404, detail="google login is not configured")
    return GoogleIdentityProvider(GoogleClient(client_id, client_secret, redirect_uri))
