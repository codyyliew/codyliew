from contextlib import asynccontextmanager
from itertools import groupby
from uuid import UUID

from fastapi import APIRouter, Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select, text
from sqlalchemy.orm import Session

from backend.auth import require_admin, require_trusted_origin, require_viewer
from backend.config import get_settings
from backend.db import make_engine
from backend.models import EventIn, EventOut, YearOut
from backend.schema import TimelineEvent

AdminWrite = [Depends(require_admin), Depends(require_trusted_origin)]


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.engine = make_engine()
    yield
    app.state.engine.dispose()


router = APIRouter()


def to_event_out(event: TimelineEvent) -> EventOut:
    return EventOut(id=event.id, year=event.year, title=event.title, summary=event.summary)


def find_event(session: Session, event_id: UUID) -> TimelineEvent:
    event = session.get(TimelineEvent, event_id)
    if event is None:
        raise HTTPException(status_code=404, detail="event not found")
    return event


@router.get("/healthz")
def healthz(request: Request) -> dict[str, str]:
    with Session(request.app.state.engine) as session:
        session.execute(text("SELECT 1"))
    return {"status": "ok"}


@router.get("/timeline", dependencies=[Depends(require_viewer)])
def list_timeline(request: Request) -> list[YearOut]:
    query = select(TimelineEvent).order_by(TimelineEvent.year.desc(), TimelineEvent.created_at)
    with Session(request.app.state.engine) as session:
        events = [to_event_out(event) for event in session.scalars(query)]
    return [
        YearOut(year=year, events=list(group))
        for year, group in groupby(events, key=lambda event: event.year)
    ]


@router.post("/timeline/events", status_code=201, dependencies=AdminWrite)
def create_event(payload: EventIn, request: Request) -> EventOut:
    event = TimelineEvent(**payload.model_dump())
    with Session(request.app.state.engine) as session, session.begin():
        session.add(event)
        session.flush()
        session.refresh(event)
        return to_event_out(event)


@router.put("/timeline/events/{event_id}", dependencies=AdminWrite)
def update_event(event_id: UUID, payload: EventIn, request: Request) -> EventOut:
    with Session(request.app.state.engine) as session, session.begin():
        event = find_event(session, event_id)
        for field, value in payload.model_dump().items():
            setattr(event, field, value)
        session.flush()
        session.refresh(event)
        return to_event_out(event)


@router.delete("/timeline/events/{event_id}", status_code=204, dependencies=AdminWrite)
def delete_event(event_id: UUID, request: Request) -> None:
    with Session(request.app.state.engine) as session, session.begin():
        session.delete(find_event(session, event_id))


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
