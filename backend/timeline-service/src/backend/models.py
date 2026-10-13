from uuid import UUID

from pydantic import BaseModel, Field


class UserOut(BaseModel):
    id: UUID
    email: str
    roles: dict[str, str]


class EventIn(BaseModel):
    year: int = Field(ge=1900, le=2200)
    title: str = Field(min_length=1, max_length=200)
    summary: str = Field(max_length=2000)


class EventOut(BaseModel):
    id: UUID
    year: int
    title: str
    summary: str


class YearOut(BaseModel):
    year: int
    events: list[EventOut]
