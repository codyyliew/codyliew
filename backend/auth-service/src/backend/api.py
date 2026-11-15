import logging
from contextlib import asynccontextmanager
from typing import Annotated
from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, FastAPI, HTTPException, Query, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.auth import (
    SESSION_COOKIE,
    authenticate,
    clear_auth_cookies,
    current_user,
    delete_session,
    find_or_create_oauth_user,
    hash_password,
    require_trusted_origin,
    start_login,
)
from backend.config import get_settings
from backend.db import make_engine
from backend.models import Jwks, LoginRequest, SignupRequest, UserOut
from backend.oauth import (
    ATTEMPT_COOKIE,
    GOOGLE_PROVIDER,
    IdentityProvider,
    OAuthError,
    clear_attempt_cookie,
    get_identity_provider,
    open_attempt,
    resolve_next_url,
    set_attempt_cookie,
    start_attempt,
)
from backend.schema import User
from backend.tokens import build_jwks

TrustedOrigin = Depends(require_trusted_origin)
GoogleProvider = Annotated[IdentityProvider, Depends(get_identity_provider)]


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.engine = make_engine()
    yield
    app.state.engine.dispose()


router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/healthz")
def healthz(request: Request) -> dict[str, str]:
    with Session(request.app.state.engine) as session:
        session.execute(text("SELECT 1"))
    return {"status": "ok"}


@router.post("/auth/signup", status_code=201, dependencies=[TrustedOrigin])
def signup(payload: SignupRequest, request: Request, response: Response) -> UserOut:
    user = User(email=payload.email.lower(), password_hash=hash_password(payload.password))
    with Session(request.app.state.engine) as session, session.begin():
        session.add(user)
        try:
            session.flush()
        except IntegrityError:
            raise HTTPException(status_code=409, detail="email already registered") from None
        return start_login(session, response, user)


@router.post("/auth/login", dependencies=[TrustedOrigin])
def login(payload: LoginRequest, request: Request, response: Response) -> UserOut:
    with Session(request.app.state.engine) as session, session.begin():
        user = authenticate(session, payload.email.lower(), payload.password)
        return start_login(session, response, user)


@router.post("/auth/logout", status_code=204, dependencies=[TrustedOrigin])
def logout(request: Request, response: Response) -> None:
    token = request.cookies.get(SESSION_COOKIE)
    if token is not None:
        with Session(request.app.state.engine) as session, session.begin():
            delete_session(session, token)
    clear_auth_cookies(response)


@router.get("/auth/google/start")
def google_start(
    provider: GoogleProvider, next_url: Annotated[str | None, Query(alias="next")] = None
) -> RedirectResponse:
    attempt = start_attempt(resolve_next_url(next_url, get_settings()))
    response = RedirectResponse(provider.build_authorization_url(attempt), status_code=303)
    set_attempt_cookie(response, attempt)
    return response


@router.get("/auth/google/callback")
def google_callback(
    request: Request, provider: GoogleProvider, code: str | None = None, state: str | None = None
) -> RedirectResponse:
    public_url = get_settings().auth_public_url
    if public_url is not None and urlsplit(public_url).netloc != request.url.netloc:
        return RedirectResponse(f"{public_url}{request.url.path}?{request.url.query}", 303)
    try:
        attempt = open_attempt(request.cookies.get(ATTEMPT_COOKIE), state)
        if code is None:
            raise OAuthError("google returned no code")
        identity = provider.fetch_identity(code, attempt)
    except OAuthError as error:
        logger.warning("google login failed: %s", error)
        response = RedirectResponse(f"{get_settings().trusted_origin}/login?error=google", 303)
        clear_attempt_cookie(response)
        return response
    response = RedirectResponse(attempt.next_url, status_code=303)
    with Session(request.app.state.engine) as session, session.begin():
        user = find_or_create_oauth_user(session, GOOGLE_PROVIDER, identity)
        start_login(session, response, user)
    clear_attempt_cookie(response)
    return response


@router.get("/.well-known/jwks.json")
def jwks() -> Jwks:
    return build_jwks()


@router.get("/auth/me")
def me(user: Annotated[UserOut, Depends(current_user)]) -> UserOut:
    return user


def create_app() -> FastAPI:
    app = FastAPI(lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[get_settings().trusted_origin],
        allow_credentials=True,
        allow_methods=["GET", "POST"],
        allow_headers=["content-type"],
    )
    app.include_router(router)
    return app
