import hashlib
import secrets
from datetime import UTC, datetime, timedelta
from uuid import UUID

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import HTTPException, Request, Response
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from backend.config import get_settings
from backend.models import UserOut
from backend.oauth import ProviderIdentity
from backend.schema import AuthSession, OAuthIdentity, User, UserAppRole
from backend.tokens import access_token_matches, issue_access_token

SESSION_COOKIE = "session"
ACCESS_COOKIE = "access"

hasher = PasswordHasher()
UNKNOWN_USER_HASH = hasher.hash("unknown-user-timing-pad")


def hash_password(password: str) -> str:
    return hasher.hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    try:
        return hasher.verify(password_hash, password)
    except VerifyMismatchError:
        return False


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def authenticate(session: Session, email: str, password: str) -> User:
    user = session.scalars(select(User).where(User.email == email)).first()
    password_hash = user.password_hash if user is not None else None
    is_valid = verify_password(password_hash or UNKNOWN_USER_HASH, password)
    if password_hash is None or not is_valid:
        raise HTTPException(status_code=401, detail="invalid email or password")
    return user


def find_or_create_oauth_user(session: Session, provider: str, identity: ProviderIdentity) -> User:
    linked = session.scalars(
        select(User)
        .join(OAuthIdentity, OAuthIdentity.user_id == User.id)
        .where(OAuthIdentity.provider == provider, OAuthIdentity.subject == identity.subject)
    ).first()
    if linked is not None:
        return linked
    user = session.scalars(select(User).where(User.email == identity.email)).first()
    if user is None:
        user = User(email=identity.email, password_hash=None)
        session.add(user)
        session.flush()
    session.add(OAuthIdentity(provider=provider, subject=identity.subject, user_id=user.id))
    return user


def create_session(session: Session, user_id: UUID) -> str:
    token = secrets.token_urlsafe(32)
    ttl = timedelta(days=get_settings().session_ttl_days)
    session.add(
        AuthSession(
            token_hash=hash_token(token), user_id=user_id, expires_at=datetime.now(UTC) + ttl
        )
    )
    return token


def delete_session(session: Session, token: str) -> None:
    session.execute(delete(AuthSession).where(AuthSession.token_hash == hash_token(token)))


def find_user_by_token(session: Session, token: str) -> User:
    user = session.scalars(
        select(User)
        .join(AuthSession, AuthSession.user_id == User.id)
        .where(AuthSession.token_hash == hash_token(token), AuthSession.expires_at > func.now())
    ).first()
    if user is None:
        raise HTTPException(status_code=401, detail="not authenticated")
    return user


def renew_session_if_due(session: Session, token: str, response: Response) -> None:
    settings = get_settings()
    ttl = timedelta(days=settings.session_ttl_days)
    now = datetime.now(UTC)
    auth_session = session.get(AuthSession, hash_token(token))
    hard_limit = auth_session.created_at + timedelta(days=settings.session_max_days)
    new_expiry = min(now + ttl, hard_limit)
    if auth_session.expires_at - now < ttl / 2 and new_expiry > auth_session.expires_at:
        auth_session.expires_at = new_expiry
        set_session_cookie(response, token, new_expiry - now)


def set_session_cookie(response: Response, token: str, lifetime: timedelta | None = None) -> None:
    settings = get_settings()
    lifetime = lifetime or timedelta(days=settings.session_ttl_days)
    response.set_cookie(
        SESSION_COOKIE,
        token,
        max_age=int(lifetime.total_seconds()),
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        domain=settings.cookie_domain,
    )


def clear_session_cookie(response: Response) -> None:
    settings = get_settings()
    response.delete_cookie(SESSION_COOKIE, domain=settings.cookie_domain)


def require_trusted_origin(request: Request) -> None:
    origin = request.headers.get("origin")
    if origin is not None and origin != get_settings().trusted_origin:
        raise HTTPException(status_code=403, detail="untrusted origin")


def to_user_out(session: Session, user: User) -> UserOut:
    rows = session.execute(
        select(UserAppRole.app, UserAppRole.role).where(UserAppRole.user_id == user.id)
    )
    return UserOut(id=user.id, email=user.email, roles={app: role for app, role in rows})


def set_access_cookie(response: Response, user: UserOut) -> None:
    settings = get_settings()
    response.set_cookie(
        ACCESS_COOKIE,
        issue_access_token(user),
        max_age=settings.access_ttl_minutes * 60,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        domain=settings.cookie_domain,
    )


def clear_auth_cookies(response: Response) -> None:
    clear_session_cookie(response)
    response.delete_cookie(ACCESS_COOKIE, domain=get_settings().cookie_domain)


def start_login(session: Session, response: Response, user: User) -> UserOut:
    set_session_cookie(response, create_session(session, user.id))
    user_out = to_user_out(session, user)
    set_access_cookie(response, user_out)
    return user_out


def current_user(request: Request, response: Response) -> UserOut:
    token = request.cookies.get(SESSION_COOKIE)
    if token is None:
        raise HTTPException(status_code=401, detail="not authenticated")
    with Session(request.app.state.engine) as session, session.begin():
        user = find_user_by_token(session, token)
        renew_session_if_due(session, token, response)
        user_out = to_user_out(session, user)
    if not access_token_matches(request.cookies.get(ACCESS_COOKIE), user_out):
        set_access_cookie(response, user_out)
    return user_out
