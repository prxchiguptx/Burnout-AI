from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from .. import models, schemas, auth
from ..database import SessionLocal
from ..services.sentiment_engine import analyze_sentiment

router = APIRouter(prefix="/journal", tags=["Journal"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ------------------------
# POST - Create Journal Entry
# ------------------------

@router.post("/", response_model=schemas.JournalResponse)
def create_journal_entry(
    entry: schemas.JournalCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    sentiment = analyze_sentiment(entry.content)

    new_entry = models.JournalEntry(
        user_id=current_user.id,
        content=entry.content,
        sentiment_score=sentiment,
        created_at=datetime.utcnow()
    )

    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)

    return new_entry


# ------------------------
# GET - Fetch My Journal Entries
# ------------------------

@router.get("/", response_model=List[schemas.JournalResponse])
def get_my_journals(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    entries = db.query(models.JournalEntry).filter(
        models.JournalEntry.user_id == current_user.id
    ).order_by(models.JournalEntry.created_at.desc()).all()

    return entries
