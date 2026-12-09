from datetime import datetime, timezone

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint, false
from sqlalchemy.orm import Mapped, mapped_column, relationship

from db.connection import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    current_lab_index: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_admin: Mapped[bool] = mapped_column(Boolean, default=False, server_default=false(), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    lab_progress: Mapped[list["LabProgress"]] = relationship(back_populates="user", cascade="all, delete-orphan")


class AdminInvite(Base):
    """One-time, email-bound invite created by the owner. Only a hash of the code is stored."""

    __tablename__ = "admin_invites"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    code_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    used_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class Lab(Base):
    """Mirrors the id/title of the frontend's static LABS content, just enough to be a real FK target."""

    __tablename__ = "labs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)

    progress_rows: Mapped[list["LabProgress"]] = relationship(back_populates="lab")


class LabProgress(Base):
    __tablename__ = "lab_progress"
    __table_args__ = (UniqueConstraint("user_id", "lab_id", name="uq_lab_progress_user_lab"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    lab_id: Mapped[int] = mapped_column(ForeignKey("labs.id"), nullable=False)
    done: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    hint_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user: Mapped["User"] = relationship(back_populates="lab_progress")
    lab: Mapped["Lab"] = relationship(back_populates="progress_rows")


class CellCode(Base):
    __tablename__ = "cell_code"
    __table_args__ = (UniqueConstraint("user_id", "lab_id", "cell_id", name="uq_cell_code_user_lab_cell"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    lab_id: Mapped[int] = mapped_column(ForeignKey("labs.id"), nullable=False)
    cell_id: Mapped[str] = mapped_column(String(64), nullable=False)
    source: Mapped[str] = mapped_column(Text, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)


class ReadingBookmark(Base):
    """Where a student left off reading a lab: one per user/lab. The anchor id and the heading's text
    are both kept so the spot can still be found if the reading's headings are reordered."""

    __tablename__ = "reading_bookmarks"
    __table_args__ = (UniqueConstraint("user_id", "lab_id", name="uq_reading_bookmarks_user_lab"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    lab_id: Mapped[int] = mapped_column(ForeignKey("labs.id"), nullable=False)
    anchor_id: Mapped[str] = mapped_column(String(128), nullable=False)
    label: Mapped[str] = mapped_column(String(255), nullable=False)
    # Set only when the bookmark is a selected line or word instead of a heading; found again by text + context.
    text: Mapped[str] = mapped_column(Text, default="", server_default="", nullable=False)
    prefix: Mapped[str] = mapped_column(Text, default="", server_default="", nullable=False)
    suffix: Mapped[str] = mapped_column(Text, default="", server_default="", nullable=False)
    color: Mapped[str] = mapped_column(String(7), default="", server_default="", nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)


class ReadingProgress(Base):
    """The page a student was last on in a lab, saved automatically as they read (no bookmark needed).
    updated_at is bumped on every visit, so the newest row is the lab they were last reading."""

    __tablename__ = "reading_progress"
    __table_args__ = (UniqueConstraint("user_id", "lab_id", name="uq_reading_progress_user_lab"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    lab_id: Mapped[int] = mapped_column(ForeignKey("labs.id"), nullable=False)
    page: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)


class ReadingHighlight(Base):
    """A passage a student highlighted in a lab's reading, with a color and an optional note.
    The passage is found again by its text plus a little text on either side, since the page has no stable offsets."""

    __tablename__ = "reading_highlights"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    lab_id: Mapped[int] = mapped_column(ForeignKey("labs.id"), nullable=False)
    text: Mapped[str] = mapped_column(Text, nullable=False)
    prefix: Mapped[str] = mapped_column(Text, default="", server_default="", nullable=False)
    suffix: Mapped[str] = mapped_column(Text, default="", server_default="", nullable=False)
    color: Mapped[str] = mapped_column(String(7), nullable=False)
    note: Mapped[str] = mapped_column(Text, default="", server_default="", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)


class CellResult(Base):
    """Per-user practice cell outcome: passed stays true once earned, attempts counts every judged run."""

    __tablename__ = "cell_results"
    __table_args__ = (UniqueConstraint("user_id", "lab_id", "cell_id", name="uq_cell_results_user_lab_cell"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    lab_id: Mapped[int] = mapped_column(ForeignKey("labs.id"), nullable=False)
    cell_id: Mapped[str] = mapped_column(String(64), nullable=False)
    passed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    attempts: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    hints_used: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    # Solution reveals: comma-separated part ids ("all" = whole solution) and the points they cost.
    revealed_parts: Mapped[str] = mapped_column(Text, default="", server_default="", nullable=False)
    solution_penalty: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    # True when the pass was credited by a jump test instead of earned by submitting the cell.
    jumped: Mapped[bool] = mapped_column(Boolean, default=False, server_default=false(), nullable=False)
    feedback: Mapped[str | None] = mapped_column(Text, nullable=True)
    first_passed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    last_attempt_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class UserActivity(Base):
    """One row per user per active UTC day; drives the learning streak and the daily goals."""

    __tablename__ = "user_activity"
    __table_args__ = (UniqueConstraint("user_id", "day", name="uq_user_activity_user_day"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    # Midnight UTC of the active day.
    day: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    points_earned: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    exercises_passed: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)


class Resource(Base):
    """A week's learning resource: an ordered list of text/code/link blocks authored by an admin.
    Week 1 is the static lab list and is never stored. released_at is null while it's a draft."""

    __tablename__ = "resources"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    week: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    summary: Mapped[str] = mapped_column(Text, default="", nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    blocks: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    released_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    uploaded_by: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)


class Review(Base):
    """A student's review of a lab or one of its topics/sub-topics (topic "" = the whole lab).
    One per user/lab/topic: resubmitting updates it. Only the owner can read these."""

    __tablename__ = "reviews"
    __table_args__ = (UniqueConstraint("user_id", "lab_id", "topic", name="uq_reviews_user_lab_topic"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    lab_id: Mapped[int] = mapped_column(ForeignKey("labs.id"), index=True, nullable=False)
    topic: Mapped[str] = mapped_column(String(255), default="", server_default="", nullable=False)
    rating: Mapped[int] = mapped_column(Integer, nullable=False)
    comment: Mapped[str] = mapped_column(Text, default="", server_default="", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user: Mapped["User"] = relationship()
