import numpy as np


import numpy as np


def calculate_burnout_score(logs):
    if len(logs) < 3:
        return 0

    planned = np.array([l.planned_study for l in logs])
    actual = np.array([l.actual_study for l in logs])
    focus = np.array([l.focus_rating for l in logs])
    mood = np.array([l.mood_rating for l in logs])
    sleep = np.array([l.sleep_hours for l in logs])

    # -----------------------------
    # 1. Study Compliance Component
    # -----------------------------
    compliance_ratios = []
    for p, a in zip(planned, actual):
        if p > 0:
            gap = max(p - a, 0) / p
            compliance_ratios.append(gap)

    compliance_component = np.mean(compliance_ratios) if compliance_ratios else 0

    # -----------------------------
    # 2. Focus Component (Low focus = higher burnout)
    # Assuming focus scale -1 to 5
    # -----------------------------
    max_focus = 5
    focus_component = np.mean((max_focus - focus) / max_focus)

    # -----------------------------
    # 3. Mood Component (Low mood = higher burnout)
    # -----------------------------
    mood_component = np.mean((max_focus - mood) / max_focus)

    # -----------------------------
    # 4. Sleep Deficit Component
    # Ideal sleep = 8 hours
    # -----------------------------
    ideal_sleep = 8
    sleep_deficits = [max(ideal_sleep - s, 0) / ideal_sleep for s in sleep]
    sleep_component = np.mean(sleep_deficits)

    # -----------------------------
    # Final Weighted Burnout Score
    # -----------------------------
    burnout_score = (
        0.35 * compliance_component +
        0.25 * focus_component +
        0.25 * mood_component +
        0.15 * sleep_component
    ) * 100

    return min(100, max(0, round(burnout_score, 2)))

def generate_insight(logs, score):
    if len(logs) < 3:
        return "Not enough data to analyze patterns yet."

    sleep = [l.sleep_hours for l in logs]
    focus = [l.focus_rating for l in logs]
    mood = [l.mood_rating for l in logs]
    study = [l.actual_study for l in logs]

    insights = []

    # Sleep trend
    if sleep[-1] < sleep[0]:
        insights.append("Your sleep duration has decreased over recent days.")

    # Focus drop despite study effort
    if study[-1] >= study[0] and focus[-1] < focus[0]:
        insights.append("You are studying similar hours but your focus is dropping, which may indicate mental fatigue.")

    # Mood decline
    if mood[-1] < mood[0]:
        insights.append("Your mood ratings show a downward trend.")

    # High workload + low sleep
    if sum(study)/len(study) > 6 and sum(sleep)/len(sleep) < 6:
        insights.append("High study hours combined with low sleep can accelerate burnout.")

    # Risk level message
    if score >= 60:
        insights.append("You are at high risk of burnout. Consider taking a recovery day.")
    elif score >= 30:
        insights.append("Moderate burnout risk detected. Small adjustments in sleep and workload may help.")
    else:
        insights.append("Your burnout risk is currently low.")

    return " ".join(insights)

def generate_recommendation(score, emotional_message):
    if score >= 70:
        return "Take a full recovery day. Reduce study load and prioritize sleep."

    if score >= 50:
        if "negative" in emotional_message.lower() or "stress" in emotional_message.lower():
            return "Consider reducing study hours slightly and adding a light recovery activity like walking or meditation."
        return "Focus on improving sleep consistency and hydration this week."

    if score >= 30:
        return "Make small adjustments: add 30 minutes of sleep and short focus breaks."

    return "Keep maintaining your current routine. You're doing well."
