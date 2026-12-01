
from datetime import datetime, timezone


WEIGHTS = {
    "category": 25,
    "brand": 20,
    "location": 20,
    "date": 20,
    "color": 15
}


def normalize(value):
    if not value:
        return ""

    return str(value).strip().lower()


def calculate_date_score(date1, date2):
    if not date1 or not date2:
        return 0

    difference = abs((date1.date() - date2.date()).days)

    if difference == 0:
        return 20
    elif difference <= 2:
        return 15
    elif difference <= 5:
        return 10
    elif difference <= 10:
        return 5

    return 0


def calculate_similarity(lost_report, found_report):
    score = 0
    matched_factors = []

    for field in ["category", "brand", "location", "color"]:
        lost_value = normalize(getattr(lost_report, field, ""))
        found_value = normalize(getattr(found_report, field, ""))

        if lost_value and found_value and lost_value == found_value:
            score += WEIGHTS[field]
            matched_factors.append(field)

    date_score = calculate_date_score(
        lost_report.created_at,
        found_report.created_at
    )

    score += date_score

    if date_score > 0:
        matched_factors.append("date")

    return {
        "score": score,
        "matched_factors": matched_factors
    }
