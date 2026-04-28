import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, r2_score

def extract_features(logs):
    if len(logs) < 5:
        return None

    sleep = np.array([l.sleep_hours for l in logs])
    focus = np.array([l.focus_rating for l in logs])
    mood = np.array([l.mood_rating for l in logs])
    study = np.array([l.actual_study for l in logs])
    water = np.array([l.water_intake for l in logs])

    features = [
        np.mean(sleep),
        np.mean(focus),
        np.mean(mood),
        sleep[-1] - sleep[0],           # sleep trend
        mood[-1] - mood[0],             # mood trend
        np.std(study),                  # study volatility
        np.std(focus),                  # focus volatility
        np.mean(water)
    ]

    return np.array(features)


def train_model(feature_matrix, targets):
    model = LinearRegression()
    model.fit(feature_matrix, targets)
    return model


def predict_next_sentiment(model, features):
    return model.predict([features])[0]

def build_training_data(logs, journals):
    """
    logs: ordered oldest → newest
    journals: ordered oldest → newest
    """

    if len(logs) < 6 or len(journals) < 6:
        return None, None

    X = []
    y = []

    for i in range(len(logs) - 5):
        window = logs[i:i+5]
        features = extract_features(window)

        if features is None:
            continue

        # Target = sentiment of next day
        target_index = i + 5

        if target_index < len(journals):
            target_sentiment = journals[target_index].sentiment_score
            X.append(features)
            y.append(target_sentiment)

    if len(X) == 0:
        return None, None

    return np.array(X), np.array(y)
def train_and_predict(logs, journals):
    X, y = build_training_data(logs, journals)

    if X is None:
        return None, None

    model = train_model(X, y)

    # Use last 5 logs to predict next sentiment
    latest_window = logs[-5:]
    features = extract_features(latest_window)

    prediction = predict_next_sentiment(model, features)

    return prediction, model
import numpy as np

def evaluate_model(model, X, y):
    predictions = model.predict(X)

    mse = mean_squared_error(y, predictions)
    r2 = r2_score(y, predictions)

    # Handle NaN safely
    if np.isnan(r2):
        r2 = 0.0

    if np.isnan(mse):
        mse = 0.0

    return {
        "mse": float(mse),
        "r2_score": float(r2)
    }
def get_prediction_vs_actual(model, X, y):
    predictions = model.predict(X)

    return {
        "actual": y.tolist(),
        "predicted": predictions.tolist()
    }
