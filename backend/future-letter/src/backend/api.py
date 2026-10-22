from contextlib import asynccontextmanager
from datetime import timedelta
from typing import NoReturn
from uuid import UUID

from fastapi import FastAPI, HTTPException, Request
from sqlalchemy import ColumnElement, and_, delete, func, select, text, update
from sqlalchemy.orm import Session

from backend.db import make_engine
from backend.models import LetterCreate, LetterCreated
from backend.schema import Letter


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.engine = make_engine()
    yield
    app.state.engine.dispose()


EDIT_GRACE = timedelta(minutes=30)

app = FastAPI(lifespan=lifespan)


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


@app.get("/healthz")
def healthz(request: Request) -> dict[str, str]:
    with Session(request.app.state.engine) as session:
        session.execute(text("SELECT 1"))
    return {"status": "ok"}


@app.post("/letters", status_code=201)
def create_letter(payload: LetterCreate, request: Request) -> LetterCreated:
    letter = Letter(**payload.model_dump())
    with Session(request.app.state.engine) as session, session.begin():
        session.add(letter)
        session.flush()
        return LetterCreated(id=letter.id, deliver_at=letter.deliver_at)


@app.put("/letters/{letter_id}")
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


@app.delete("/letters/{letter_id}", status_code=204)
def cancel_letter(letter_id: UUID, request: Request) -> None:
    statement = delete(Letter).where(is_editable(letter_id)).returning(Letter.id)
    with Session(request.app.state.engine) as session, session.begin():
        if session.execute(statement).one_or_none() is None:
            raise_not_editable(session, letter_id)
