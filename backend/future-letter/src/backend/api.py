from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from sqlalchemy import text
from sqlalchemy.orm import Session

from backend.db import make_engine
from backend.models import LetterCreate, LetterCreated
from backend.schema import Letter


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.engine = make_engine()
    yield
    app.state.engine.dispose()


app = FastAPI(lifespan=lifespan)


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
