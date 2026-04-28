def analyze_sentiment(text: str) -> float:
    text = text.lower()

    positive_words = [
    "motivated", "happy", "confident", "productive",
    "focused", "energetic", "excited", "improving",
    "consistent", "calm", "clear", "progress",
    "balanced", "optimistic"
]

    negative_words = [
    "tired", "exhausted", "stressed", "anxious",
    "demotivated", "burnt out", "overwhelmed",
    "sad", "hopeless", "distracted",
    "guilty", "confused", "lost", "pressure",
    "panic", "fear", "failure", "frustrated",
    "drained", "empty", "cannot focus",
    "can't focus", "no focus", "uncertain",
    "overthinking", "low energy"
]

    score = 0

    for word in positive_words:
        if word in text:
            score += 1.5

    for word in negative_words:
        if word in text:
            score -= 1.5

    # Normalize score between -1 and +1
    if score > 0:
        return min(1.0, score / 3)
    elif score < 0:
        return max(-1.0, score / 3)
    else:
        return 0.0

import numpy as np

def analyze_emotional_trend(entries):
    if len(entries) < 3:
        return "Not enough emotional data to detect trends."

    scores = np.array([e.sentiment_score for e in entries])

    recent = scores[-5:] if len(scores) >= 5 else scores

    avg = np.mean(recent)
    trend = recent[-1] - recent[0]
    volatility = np.std(recent)

    # Sustained negative emotional state
    if avg <= -0.4:
        return "Your recent journal entries reflect sustained emotional strain."

    # Strong emotional decline
    if trend <= -0.3:
        return "Your emotional tone has declined noticeably over recent entries."

    # High emotional instability
    if volatility >= 0.5:
        return "Your emotional state has been fluctuating significantly."

    # Mild negative drift
    if avg < -0.1:
        return "You appear slightly emotionally fatigued recently."

    return "Your emotional state appears stable."
