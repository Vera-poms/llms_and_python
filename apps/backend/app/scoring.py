from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

import exercises
from db.models import CellResult, UserActivity
from schemas import GoalOut, LabScoreOut, ScoreOut, StatsOut


def _percent(earned: int, possible: int) -> float:
    return round(earned / possible * 100, 1) if possible else 0.0


def compute_score(db: Session, user_id: int) -> ScoreOut:
    # Revealing the solution costs points, taken off whatever the item would otherwise earn.
    passed = {
        (r.lab_id, r.cell_id): r.solution_penalty or 0
        for r in db.query(CellResult).filter(CellResult.user_id == user_id, CellResult.passed.is_(True)).all()
    }

    labs = []
    total_earned = total_possible = 0
    for lab_id in exercises.LAB_IDS:
        items = exercises.items_for_lab(lab_id)
        possible = sum(i.points for i in items)
        earned = sum(max(0, i.points - passed[(i.lab_id, i.cell_id)]) for i in items if (i.lab_id, i.cell_id) in passed)
        labs.append(LabScoreOut(lab_id=lab_id, earned=earned, possible=possible, percent=_percent(earned, possible)))
        total_earned += earned
        total_possible += possible

    return ScoreOut(earned=total_earned, possible=total_possible, percent=_percent(total_earned, total_possible), labs=labs)


def score_percents(db: Session, user_ids: list[int]) -> dict[int, float]:
    """Overall course percentage for many users with a single query (used by the admin user list)."""
    points = {(i.lab_id, i.cell_id): i.points for i in exercises.all_items()}
    possible = sum(points.values())
    earned = dict.fromkeys(user_ids, 0)
    rows = (
        db.query(CellResult.user_id, CellResult.lab_id, CellResult.cell_id, CellResult.solution_penalty)
        .filter(CellResult.user_id.in_(user_ids), CellResult.passed.is_(True))
        .all()
    )
    for user_id, lab_id, cell_id, penalty in rows:
        if (lab_id, cell_id) in points:
            earned[user_id] += max(0, points[(lab_id, cell_id)] - (penalty or 0))
    return {user_id: _percent(value, possible) for user_id, value in earned.items()}


# --- Learning streak, XP level and daily goals ---------------------------------------------------

LEVEL_STEP = 100  # points per level
LEVEL_NAMES = ["Prompt Apprentice", "Token Tinkerer", "Context Crafter", "Model Wrangler", "Agent Builder", "LLM Engineer"]
DAILY_POINTS_GOAL = 20
DAILY_EXERCISES_GOAL = 1


def _day_start(moment: datetime) -> datetime:
    return moment.astimezone(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)


def _today() -> datetime:
    return _day_start(datetime.now(timezone.utc))


def touch_activity(db: Session, user_id: int, points: int = 0, passed: bool = False) -> None:
    """Mark today as an active day for the user and add any points / newly passed exercise to it. Commits."""
    today = _today()
    row = db.query(UserActivity).filter(UserActivity.user_id == user_id, UserActivity.day == today).first()
    if row is None:
        row = UserActivity(user_id=user_id, day=today, points_earned=0, exercises_passed=0)
        db.add(row)
    row.points_earned = (row.points_earned or 0) + points
    row.exercises_passed = (row.exercises_passed or 0) + (1 if passed else 0)
    db.commit()


def _backfill_activity(db: Session, user_id: int) -> None:
    """Users from before streaks existed: seed their active days from when they first passed exercises."""
    if db.query(UserActivity.id).filter(UserActivity.user_id == user_id).first() is not None:
        return
    points = {(i.lab_id, i.cell_id): i.points for i in exercises.all_items()}
    days: dict[datetime, list[int]] = {}
    rows = db.query(CellResult).filter(CellResult.user_id == user_id, CellResult.first_passed_at.isnot(None)).all()
    for r in rows:
        day = _day_start(r.first_passed_at)
        entry = days.setdefault(day, [0, 0])
        entry[0] += max(0, points.get((r.lab_id, r.cell_id), 0) - (r.solution_penalty or 0))
        entry[1] += 1
    for day, (pts, count) in days.items():
        db.add(UserActivity(user_id=user_id, day=day, points_earned=pts, exercises_passed=count))
    if days:
        db.commit()


def level_for(xp: int) -> tuple[int, str, int, int]:
    """(level, name, xp into this level, xp the level needs)."""
    level = xp // LEVEL_STEP + 1
    name = LEVEL_NAMES[min(level - 1, len(LEVEL_NAMES) - 1)]
    return level, name, xp % LEVEL_STEP, LEVEL_STEP


def streaks(days: set[datetime], today: datetime) -> tuple[int, int]:
    """(current, longest). The current streak survives until the end of tomorrow's first day: yesterday still counts."""
    longest = run = 0
    prev: datetime | None = None
    for d in sorted(days):
        run = run + 1 if prev is not None and d - prev == timedelta(days=1) else 1
        longest = max(longest, run)
        prev = d
    cursor = today if today in days else today - timedelta(days=1)
    current = 0
    while cursor in days:
        current += 1
        cursor -= timedelta(days=1)
    return current, longest


def compute_stats(db: Session, user_id: int) -> StatsOut:
    _backfill_activity(db, user_id)
    today = _today()
    rows = db.query(UserActivity).filter(UserActivity.user_id == user_id).all()
    days = {_day_start(r.day) for r in rows}
    current, longest = streaks(days, today)
    todays = next((r for r in rows if _day_start(r.day) == today), None)
    today_points = todays.points_earned if todays else 0
    today_passed = todays.exercises_passed if todays else 0

    xp = compute_score(db, user_id).earned
    level, level_name, into, needed = level_for(xp)
    monday = today - timedelta(days=today.weekday())
    week = [(monday + timedelta(days=i)) in days for i in range(7)]
    goals = [
        GoalOut(key="points", label=f"Earn {DAILY_POINTS_GOAL} points", progress=min(today_points, DAILY_POINTS_GOAL), target=DAILY_POINTS_GOAL),
        GoalOut(key="exercises", label="Pass 1 exercise", progress=min(today_passed, DAILY_EXERCISES_GOAL), target=DAILY_EXERCISES_GOAL),
    ]
    return StatsOut(
        xp=xp, level=level, level_name=level_name, xp_into_level=into, xp_for_next_level=needed,
        streak=current, longest_streak=longest, week=week, today_index=today.weekday(),
        practiced_today=today in days, goals=goals,
    )
