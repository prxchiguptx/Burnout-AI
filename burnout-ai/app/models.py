from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

from sqlalchemy import Float, Date, ForeignKey
from sqlalchemy.orm import relationship
from datetime import date


class DailyLog(Base):
    __tablename__ = "daily_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    sleep_hours = Column(Float)
    planned_study = Column(Float)
    actual_study = Column(Float)
    focus_rating = Column(Integer)
    mood_rating = Column(Integer)
    water_intake = Column(Float)
    mock_score = Column(Float, nullable=True)
    log_date = Column(Date, default=date.today)

    user = relationship("User")

class JournalEntry(Base):
    __tablename__ = "journal_entries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    content = Column(String)
    sentiment_score = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")
