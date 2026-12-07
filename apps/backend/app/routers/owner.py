import hmac
import logging
import secrets
from bisect import bisect_right
from datetime import date, datetime, timedelta, timezone
from io import BytesIO

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from openpyxl import Workbook
from openpyxl.styles import Font
from sqlalchemy.orm import Session

from core.config import ADMIN_INVITE_EXPIRE_HOURS, OWNER_EMAIL, OWNER_PASSWORD
from core.mail import send_admin_invite_email
from core.ratelimit import FailureLimiter
from core.security import create_owner_token, hash_invite_code
from db.models import (
    AdminInvite,
    CellCode,
    CellResult,
    Lab,
    LabProgress,
    ReadingBookmark,
    ReadingHighlight,
    ReadingProgress,
    Review,
    User,
)
from deps import get_db, require_owner
from schemas import (
    ActivityDay,
    ActivityOut,
    AdminAccountOut,
    InviteCreate,
    InviteCreated,
    InviteOut,
    OwnerLoginRequest,
    ReviewOut,
    TokenResponse,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/owner", tags=["owner"])

_limiter = FailureLimiter(max_failures=5, window_seconds=15 * 60)


def _aware(dt: datetime) -> datetime:
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def invite_status(invite: AdminInvite) -> str:
    if invite.used_at is not None:
        return "used"
    if invite.revoked_at is not None:
        return "revoked"
    if _aware(invite.expires_at) <= datetime.now(timezone.utc):
        return "expired"
    return "pending"


def _invite_out(invite: AdminInvite) -> InviteOut:
    return InviteOut(
        id=invite.id,
        email=invite.email,
        status=invite_status(invite),
        expires_at=invite.expires_at,
        created_at=invite.created_at,
    )


@router.post("/auth/login", response_model=TokenResponse)
def owner_login(payload: OwnerLoginRequest, request: Request) -> TokenResponse:
    if not OWNER_EMAIL or not OWNER_PASSWORD:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")

    key = f"ip:{request.client.host if request.client else 'unknown'}"
    if _limiter.is_blocked(key):
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Too many attempts, try again later")

    # Evaluate both comparisons (no short-circuit) so timing doesn't reveal which one failed.
    email_ok = hmac.compare_digest(payload.email.lower().encode(), OWNER_EMAIL.encode())
    password_ok = hmac.compare_digest(payload.password.encode(), OWNER_PASSWORD.encode())
    if not (email_ok and password_ok):
        _limiter.record_failure(key)
        logger.warning("Failed owner login from %s", key)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    _limiter.reset(key)
    return TokenResponse(access_token=create_owner_token())


@router.post("/auth/refresh", response_model=TokenResponse, dependencies=[Depends(require_owner)])
def owner_refresh() -> TokenResponse:
    """Swaps a still-valid owner token for a fresh one. The dashboard calls this while the owner
    is active, so the session only ends after OWNER_TOKEN_EXPIRE_MINUTES without activity."""
    return TokenResponse(access_token=create_owner_token())


@router.post(
    "/invites",
    response_model=InviteCreated,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_owner)],
)
def create_invite(payload: InviteCreate, db: Session = Depends(get_db)) -> InviteCreated:
    email = payload.email.lower()
    if db.query(User).filter(User.email == payload.email).first() is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    now = datetime.now(timezone.utc)
    # A new invite supersedes any still-pending one for the same email.
    db.query(AdminInvite).filter(
        AdminInvite.email == email, AdminInvite.used_at.is_(None), AdminInvite.revoked_at.is_(None)
    ).update({AdminInvite.revoked_at: now}, synchronize_session=False)

    code = secrets.token_urlsafe(32)
    invite = AdminInvite(
        email=email,
        code_hash=hash_invite_code(code),
        expires_at=now + timedelta(hours=ADMIN_INVITE_EXPIRE_HOURS),
    )
    db.add(invite)
    db.commit()
    db.refresh(invite)

    try:
        emailed = send_admin_invite_email(email, code, ADMIN_INVITE_EXPIRE_HOURS)
    except Exception:
        logger.exception("Failed to email admin invite %s", invite.id)
        emailed = False

    # The code is returned once so the owner can share it another way if email isn't set up.
    return InviteCreated(**_invite_out(invite).model_dump(), code=code, emailed=emailed)


@router.get("/invites", response_model=list[InviteOut], dependencies=[Depends(require_owner)])
def list_invites(db: Session = Depends(get_db)) -> list[InviteOut]:
    return [_invite_out(i) for i in db.query(AdminInvite).order_by(AdminInvite.id.desc()).all()]


@router.delete("/invites/{invite_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_owner)])
def revoke_invite(invite_id: int, db: Session = Depends(get_db)) -> None:
    invite = db.get(AdminInvite, invite_id)
    if invite is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invite not found")
    if invite.used_at is None and invite.revoked_at is None:
        invite.revoked_at = datetime.now(timezone.utc)
        db.commit()


@router.get("/admins", response_model=list[AdminAccountOut], dependencies=[Depends(require_owner)])
def list_admins(db: Session = Depends(get_db)) -> list[User]:
    return db.query(User).filter(User.is_admin.is_(True)).order_by(User.id).all()


@router.delete("/admins/{user_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_owner)])
def revoke_admin(user_id: int, db: Session = Depends(get_db)) -> None:
    user = db.get(User, user_id)
    if user is None or not user.is_admin:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Admin not found")
    user.is_admin = False
    db.commit()


@router.get("/reviews", response_model=list[ReviewOut], dependencies=[Depends(require_owner)])
def list_reviews(lab_id: int | None = None, db: Session = Depends(get_db)) -> list[ReviewOut]:
    query = db.query(Review, Lab.title, User.email).join(Lab, Lab.id == Review.lab_id).join(User, User.id == Review.user_id)
    if lab_id is not None:
        query = query.filter(Review.lab_id == lab_id)
    return [
        ReviewOut(
            id=r.id,
            lab_id=r.lab_id,
            lab_title=title,
            topic=r.topic,
            rating=r.rating,
            comment=r.comment,
            user_email=email,
            created_at=r.created_at,
            updated_at=r.updated_at,
        )
        for r, title, email in query.order_by(Review.updated_at.desc()).all()
    ]


# Every table that records a student doing something, with the column holding when they last did it.
_ACTIVITY_SOURCES = (
    (CellResult, CellResult.last_attempt_at),
    (CellCode, CellCode.updated_at),
    (LabProgress, LabProgress.updated_at),
    (ReadingProgress, ReadingProgress.updated_at),
    (ReadingBookmark, ReadingBookmark.updated_at),
    (ReadingHighlight, ReadingHighlight.updated_at),
    (Review, Review.updated_at),
)


def _bucket_start(d: date, bucket: str) -> date:
    if bucket == "week":
        return d - timedelta(days=d.weekday())
    if bucket == "month":
        return d.replace(day=1)
    return d


def _bucket_end(start: date, bucket: str) -> date:
    if bucket == "week":
        return start + timedelta(days=6)
    if bucket == "month":
        return (start.replace(day=28) + timedelta(days=4)).replace(day=1) - timedelta(days=1)
    return start


@router.get("/activity", response_model=ActivityOut, dependencies=[Depends(require_owner)])
def activity(days: int = 30, db: Session = Depends(get_db)) -> ActivityOut:
    return _activity(days, db)


@router.get("/activity/export", dependencies=[Depends(require_owner)])
def export_activity(days: int = 30, db: Session = Depends(get_db)) -> Response:
    """The same numbers as the Activity charts, as an Excel file."""
    data = _activity(days, db)
    unit = data.bucket.capitalize()

    wb = Workbook()
    summary = wb.active
    summary.title = "Summary"
    summary.append(["Metric", "Value"])
    summary.append(["Range (days)", max(1, min(days, 1830))])
    summary.append(["Each row covers one", data.bucket])
    summary.append(["Total users", data.total_users])
    summary.append(["Active users in range", data.active_users])
    summary.append(["Interactions in range", data.interactions])
    summary.append(["Generated (UTC)", datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M")])

    sheet = wb.create_sheet("Activity")
    sheet.append([f"{unit} starting", "Total users", "New users", "Active users", "Interactions"])
    for d in data.days:
        sheet.append([date.fromisoformat(d.date), d.total_users, d.new_users, d.active_users, d.interactions])

    for ws in (summary, sheet):
        for cell in ws[1]:
            cell.font = Font(bold=True)
        for column in ws.columns:
            ws.column_dimensions[column[0].column_letter].width = max(len(str(c.value or "")) for c in column) + 4
    for (cell,) in sheet.iter_rows(min_row=2, max_col=1):
        cell.number_format = "yyyy-mm-dd"
    sheet.freeze_panes = "A2"

    buffer = BytesIO()
    wb.save(buffer)
    filename = f"activity-{datetime.now(timezone.utc).date().isoformat()}.xlsx"
    return Response(
        buffer.getvalue(),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


def _activity(days: int, db: Session) -> ActivityOut:
    """Users and how much they used the platform over the last `days` days (up to 5 years). Long
    ranges are grouped by week or month so the chart stays readable. Each source row keeps only its
    latest timestamp, so a row edited again later counts on its latest day only: older periods can undercount."""
    days = max(1, min(days, 1830))
    bucket = "day" if days <= 90 else "week" if days <= 400 else "month"
    today = datetime.now(timezone.utc).date()
    first = today - timedelta(days=days - 1)
    start = datetime(first.year, first.month, first.day, tzinfo=timezone.utc)

    active: dict[date, set[int]] = {}
    interactions: dict[date, int] = {}
    for model, column in _ACTIVITY_SOURCES:
        for user_id, when in db.query(model.user_id, column).filter(column >= start).all():
            key = _bucket_start(_aware(when).astimezone(timezone.utc).date(), bucket)
            active.setdefault(key, set()).add(user_id)
            interactions[key] = interactions.get(key, 0) + 1

    created = sorted(_aware(c).astimezone(timezone.utc).date() for (c,) in db.query(User.created_at).all())
    new_by_bucket: dict[date, int] = {}
    for d in created:
        if d >= first:
            key = _bucket_start(d, bucket)
            new_by_bucket[key] = new_by_bucket.get(key, 0) + 1

    starts: list[date] = []
    d = _bucket_start(first, bucket)
    while d <= today:
        starts.append(d)
        d = _bucket_end(d, bucket) + timedelta(days=1)

    series = [
        ActivityDay(
            date=s.isoformat(),
            total_users=bisect_right(created, min(_bucket_end(s, bucket), today)),
            new_users=new_by_bucket.get(s, 0),
            active_users=len(active.get(s, ())),
            interactions=interactions.get(s, 0),
        )
        for s in starts
    ]
    return ActivityOut(
        bucket=bucket,
        days=series,
        total_users=len(created),
        active_users=len(set().union(*active.values())) if active else 0,
        interactions=sum(interactions.values()),
    )
