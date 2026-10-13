from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import APIRouter, Depends, FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.auth import (
    SESSION_COOKIE,
    authenticate,
    clear_session_cookie,
    create_session,
    current_user,
    delete_session,
    hash_password,
    require_trusted_origin,
    set_session_cookie,
)
from backend.config import get_settings
from backend.db import make_engine
from backend.models import LoginRequest, SignupRequest, UserOut
from backend.schema import User

TrustedOrigin = Depends(require_trusted_origin)


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.engine = make_engine()
    yield
    app.state.engine.dispose()


router = APIRouter()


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
        set_session_cookie(response, create_session(session, user.id))
        return UserOut(id=user.id, email=user.email, role=user.role)


@router.post("/auth/login", dependencies=[TrustedOrigin])
def login(payload: LoginRequest, request: Request, response: Response) -> UserOut:
    with Session(request.app.state.engine) as session, session.begin():
        user = authenticate(session, payload.email.lower(), payload.password)
        set_session_cookie(response, create_session(session, user.id))
        return UserOut(id=user.id, email=user.email, role=user.role)


@router.post("/auth/logout", status_code=204, dependencies=[TrustedOrigin])
def logout(request: Request, response: Response) -> None:
    token = request.cookies.get(SESSION_COOKIE)
    if token is not None:
        with Session(request.app.state.engine) as session, session.begin():
            delete_session(session, token)
    clear_session_cookie(response)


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
