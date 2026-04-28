from pydantic import BaseModel, EmailStr

class UserCreate(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: EmailStr

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

from datetime import date


class DailyLogCreate(BaseModel):
    sleep_hours: float
    planned_study: float
    actual_study: float
    focus_rating: int
    mood_rating: int
    water_intake: float
    mock_score: float | None = None


class DailyLogResponse(BaseModel):
    id: int
    sleep_hours: float
    planned_study: float
    actual_study: float
    focus_rating: int
    mood_rating: int
    water_intake: float
    mock_score: float | None
    log_date: date

    class Config:
        from_attributes = True
from datetime import datetime


class JournalCreate(BaseModel):
    content: str


class JournalResponse(BaseModel):
    id: int
    content: str
    sentiment_score: float
    created_at: datetime

    class Config:
        from_attributes = True
