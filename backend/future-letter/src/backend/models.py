from datetime import datetime
from uuid import UUID
from zoneinfo import available_timezones

from pydantic import BaseModel, EmailStr, Field, field_validator


class LetterCreate(BaseModel):
    recipient: EmailStr
    subject: str = Field(min_length=1, max_length=200)
    body: str = Field(min_length=1, max_length=20_000)
    deliver_at: datetime
    timezone: str

    @field_validator("subject")
    @classmethod
    def single_line_subject(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("subject must not be blank")
        if "\r" in v or "\n" in v:
            raise ValueError("subject must be a single line")
        return v

    @field_validator("timezone")
    @classmethod
    def known_timezone(cls, v: str) -> str:
        if v not in available_timezones():
            raise ValueError("unknown IANA timezone")
        return v

    @field_validator("deliver_at")
    @classmethod
    def aware_and_future(cls, v: datetime) -> datetime:
        if v.tzinfo is None:
            raise ValueError("deliver_at must include a UTC offset")
        if v <= datetime.now(v.tzinfo):
            raise ValueError("deliver_at must be in the future")
        return v


class LetterCreated(BaseModel):
    id: UUID
    deliver_at: datetime


class CurrentUser(BaseModel):
    id: UUID


class LetterOut(BaseModel):
    id: UUID
    recipient: str
    subject: str
    body: str
    deliver_at: datetime
    timezone: str
    status: str
    created_at: datetime
    editable_until: datetime
