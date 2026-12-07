from contextlib import asynccontextmanager
from datetime import timedelta
from typing import Annotated, NoReturn
from uuid import UUID

from fastapi import APIRouter, Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import ColumnElement, and_, delete, func, select, text, update
from sqlalchemy.orm import Session

from backend.auth import current_user, require_trusted_origin
from backend.config import get_settings
from backend.db import make_engine
from backend.models import CurrentUser, LetterCreate, LetterCreated, LetterOut
from backend.schema import Letter


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.engine = make_engine()
    yield
    app.state.engine.dispose()


EDIT_GRACE = timedelta(minutes=30)

router = APIRouter()


def is_editable(letter_id: UUID) -> ColumnElement[bool]:
    return and_(
        Letter.id == letter_id,
        Letter.status == "pending",
        Letter.created_at > func.now() - EDIT_GRACE,
    )


def raise_not_editable(session: Session, letter_id: UUID) -> NoReturn:
    if session.scalar(select(Letter.id).where(Letter.id == letter_id)) is None:
        raise HTTPException(status_code=404, detail="letter not found")
    raise HTTPException(status_code=409, detail="letter is sealed")


@router.get("/healthz")
def healthz(request: Request) -> dict[str, str]:
    with Session(request.app.state.engine) as session:
        session.execute(text("SELECT 1"))
    return {"status": "ok"}


def to_letter_out(letter: Letter) -> LetterOut:
    return LetterOut(
        id=letter.id,
        recipient=letter.recipient,
        subject=letter.subject,
        body=letter.body,
        deliver_at=letter.deliver_at,
        timezone=letter.timezone,
        status=letter.status,
        created_at=letter.created_at,
        editable_until=letter.created_at + EDIT_GRACE,
    )


@router.get("/letters")
def list_letters(
    user: Annotated[CurrentUser, Depends(current_user)], request: Request
) -> list[LetterOut]:
    statement = select(Letter).where(Letter.owner_id == user.id).order_by(Letter.created_at.desc())
    with Session(request.app.state.engine) as session:
        return [to_letter_out(letter) for letter in session.scalars(statement)]


@router.post("/letters", status_code=201, dependencies=[Depends(require_trusted_origin)])
def create_letter(
    payload: LetterCreate, request: Request, user: Annotated[CurrentUser, Depends(current_user)]
) -> LetterCreated:
    letter = Letter(owner_id=user.id, **payload.model_dump())
    with Session(request.app.state.engine) as session, session.begin():
        session.add(letter)
        session.flush()
        return LetterCreated(id=letter.id, deliver_at=letter.deliver_at)


@router.put("/letters/{letter_id}", dependencies=[Depends(require_trusted_origin)])
def update_letter(letter_id: UUID, payload: LetterCreate, request: Request) -> LetterCreated:
    statement = (
        update(Letter)
        .where(is_editable(letter_id))
        .values(**payload.model_dump())
        .returning(Letter.id, Letter.deliver_at)
    )
    with Session(request.app.state.engine) as session, session.begin():
        row = session.execute(statement).one_or_none()
        if row is None:
            raise_not_editable(session, letter_id)
        return LetterCreated(id=row.id, deliver_at=row.deliver_at)


@router.delete(
    "/letters/{letter_id}", status_code=204, dependencies=[Depends(require_trusted_origin)]
)
def cancel_letter(letter_id: UUID, request: Request) -> None:
    statement = delete(Letter).where(is_editable(letter_id)).returning(Letter.id)
    with Session(request.app.state.engine) as session, session.begin():
        if session.execute(statement).one_or_none() is None:
            raise_not_editable(session, letter_id)


def create_app() -> FastAPI:
    app = FastAPI(lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[get_settings().trusted_origin],
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE"],
        allow_headers=["content-type"],
    )
    app.include_router(router)
    return app
