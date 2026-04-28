from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from datetime import date
from ..services.burnout_engine import (
    calculate_burnout_score,
    generate_insight,
    generate_recommendation
)
from ..services.sentiment_engine import analyze_emotional_trend
from .. import models, schemas, auth
from ..database import SessionLocal
from ..services.ml_engine import (
    build_training_data,
    train_model,
    evaluate_model,
    train_and_predict,
    get_prediction_vs_actual
)


router = APIRouter(prefix="/logs", tags=["Logs"])


# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ------------------------
# POST - Create Daily Log
# ------------------------

@router.post("/", response_model=schemas.DailyLogResponse)
def create_log(
    log: schemas.DailyLogCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    new_log = models.DailyLog(
        user_id=current_user.id,
        sleep_hours=log.sleep_hours,
        planned_study=log.planned_study,
        actual_study=log.actual_study,
        focus_rating=log.focus_rating,
        mood_rating=log.mood_rating,
        water_intake=log.water_intake,
        mock_score=log.mock_score,
        log_date=date.today()
    )

    db.add(new_log)
    db.commit()
    db.refresh(new_log)

    return new_log


# ------------------------
# GET - Fetch My Logs
# ------------------------

@router.get("/", response_model=List[schemas.DailyLogResponse])
def get_my_logs(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    logs = db.query(models.DailyLog).filter(
        models.DailyLog.user_id == current_user.id
    ).all()

    return logs

# ------------------------
# GET - Burnout Score
# ------------------------

@router.get("/burnout-score")
def get_burnout_score(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Get last 7 behavioral logs
    logs = db.query(models.DailyLog).filter(
        models.DailyLog.user_id == current_user.id
    ).order_by(models.DailyLog.log_date.desc()).limit(7).all()

    logs = list(reversed(logs))

    score = calculate_burnout_score(logs)
    behavioral_insight = generate_insight(logs, score)

    # Get last 7 journal entries
    journals = db.query(models.JournalEntry).filter(
        models.JournalEntry.user_id == current_user.id
    ).order_by(models.JournalEntry.created_at.desc()).limit(7).all()

    journals = list(reversed(journals))

    emotional_insight = analyze_emotional_trend(journals)

    # Determine risk level
    if score < 30:
        level = "Low"
    elif score < 60:
        level = "Moderate"
    else:
        level = "High"

    recommendation = generate_recommendation(score, emotional_insight)

    return {
        "burnout_score": score,
        "risk_level": level,
        "logs_analyzed": len(logs),
        "behavioral_insight": behavioral_insight,
        "emotional_insight": emotional_insight,
        "recommendation": recommendation
    }
# ------------------------
# GET - Train ML Model
# ------------------------

@router.get("/ml-train")
def train_ml_model(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    logs = db.query(models.DailyLog).filter(
        models.DailyLog.user_id == current_user.id
    ).order_by(models.DailyLog.log_date.asc()).all()

    journals = db.query(models.JournalEntry).filter(
        models.JournalEntry.user_id == current_user.id
    ).order_by(models.JournalEntry.created_at.asc()).all()

    X, y = build_training_data(logs, journals)

    if X is None:
        return {
            "message": "Not enough data to train model.",
            "samples_available": 0
        }

    model = train_model(X, y)
    metrics = evaluate_model(model, X, y)

    comparison = get_prediction_vs_actual(model, X, y)

    return {
        "message": "Model trained successfully.",
        "samples_used": len(X),
        "feature_count": X.shape[1],
        "mse": round(metrics["mse"], 6),
        "r2_score": round(metrics["r2_score"], 4),
        "actual_values": comparison["actual"],
        "predicted_values": comparison["predicted"]
    }


# ------------------------
# GET - ML Predict Next Sentiment
# ------------------------

@router.get("/ml-predict")
def ml_predict(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    logs = db.query(models.DailyLog).filter(
        models.DailyLog.user_id == current_user.id
    ).order_by(models.DailyLog.log_date.asc()).all()

    journals = db.query(models.JournalEntry).filter(
        models.JournalEntry.user_id == current_user.id
    ).order_by(models.JournalEntry.created_at.asc()).all()

    prediction, model = train_and_predict(logs, journals)

    if prediction is None:
        return {
            "message": "Not enough data to train and predict.",
            "prediction_available": False
        }

    return {
        "prediction_available": True,
        "predicted_next_sentiment": round(float(prediction), 4)
    }

# ------------------------
# GET - ML Evaluation Data
# ------------------------

@router.get("/ml-evaluate")
def ml_evaluate(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    logs = db.query(models.DailyLog).filter(
        models.DailyLog.user_id == current_user.id
    ).order_by(models.DailyLog.log_date.asc()).all()

    journals = db.query(models.JournalEntry).filter(
        models.JournalEntry.user_id == current_user.id
    ).order_by(models.JournalEntry.created_at.asc()).all()

    X, y = build_training_data(logs, journals)

    if X is None:
        return {
            "message": "Not enough data to evaluate model.",
            "data_available": False
        }

    model = train_model(X, y)
    metrics = evaluate_model(model, X, y)
    comparison = get_prediction_vs_actual(model, X, y)

    return {
        "data_available": True,
        "mse": round(metrics["mse"], 6),
        "r2_score": round(metrics["r2_score"], 4),
        "actual_values": comparison["actual"],
        "predicted_values": comparison["predicted"]
    }
