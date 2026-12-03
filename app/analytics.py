"""First-party, allowlisted analytics. Never accept arbitrary properties or URLs.

Client measurements require consent; authoritative product/billing events come
from successful server operations. Analytics failures must not fail those operations.
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
import hashlib
import logging
import os
import re
import threading
import time
import uuid

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, field_validator
from typing import Literal
from app import auth, db, store

router = APIRouter(prefix="/api/analytics")
log = logging.getLogger("mapple.analytics")
_RATE: dict[str, tuple[int, int]] = {}
_RATE_LOCK = threading.Lock()
CLIENT_EVENTS = {"landing_viewed", "page_viewed", "cta_clicked", "signup_started", "pricing_viewed", "client_error"}
FEATURES = {"", "start_free", "get_started", "demo", "pricing", "upload", "retrieve", "original", "question", "agent_key", "storage", "team"}
PUBLIC_PATHS = {"/", "/brains", "/trust", "/pricing", "/features", "/how-it-works", "/sources", "/login", "/signup", "/pages", "/privacy", "/terms", "/contact", "/faq", "/workspace", "/account", "/billing", "/pay", "/payment/success", "/payment/cancel", "/team-settings"}


def enabled() -> bool:
    from app.object_storage import local_mode
    return os.getenv("HELIO_ANALYTICS_ENABLED", "1") == "1" and not local_mode()


def retention_days() -> int:
    try:
        return max(7, min(365, int(os.getenv("HELIO_ANALYTICS_RETENTION_DAYS", "90"))))
    except ValueError:
        return 90


def visitor(request: Request | None) -> str | None:
    if request is None or request.headers.get("dnt") == "1" or request.headers.get("sec-gpc") == "1":
        return None
    value = request.headers.get("x-mapple-visitor", "")
    try:
        return str(uuid.UUID(value))
    except (ValueError, AttributeError):
        return None


def record(event: str, *, identity=None, account_id=None, user_id=None, request=None,
           feature="", path="", dedupe=None, source="server", actor_id=None) -> None:
    """Callers pass enums/opaque IDs only. Dedupe keys are hashed, not exposed."""
    try:
        user_id = identity.user["id"] if identity else user_id
        account_id = identity.account["id"] if identity else account_id
        actor_id = actor_id or visitor(request) or user_id or account_id
        event_id = hashlib.sha256((event + ":" + dedupe).encode()).hexdigest() if dedupe else str(uuid.uuid4())
        cutoff = (datetime.now(timezone.utc) - timedelta(days=retention_days())).isoformat(timespec="seconds")
        with db.connect() as conn:
            if source == "server" and dedupe:
                inserted = conn.execute("INSERT INTO product_milestones (id, account_id, user_id) VALUES (?, ?, ?) ON CONFLICT(id) DO NOTHING", (event_id, account_id, user_id))
                if not inserted.rowcount:
                    return
            conn.execute("INSERT INTO product_events (id, event, source, actor_id, user_id, account_id, path, feature, created_at) "
                         "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING",
                         (event_id, event, source, actor_id, user_id, account_id,
                          path if path in PUBLIC_PATHS else "", feature if feature in FEATURES else "", store.now_iso()))
            conn.execute("DELETE FROM product_events WHERE created_at < ?", (cutoff,))
            conn.execute("DELETE FROM operations_errors WHERE created_at < ?", (cutoff,))
    except Exception:
        log.warning("Analytics write unavailable")


def action(identity, feature: str, request=None, *, activated=False) -> None:
    record("feature_used", identity=identity, feature=feature, request=request)
    if activated:
        record("first_action_completed", identity=identity, request=request, dedupe=identity.user["id"])


def original_opened(identity, request=None) -> None:
    action(identity, "original", request)
    milestone = hashlib.sha256(("first_action_completed:"+identity.user["id"]).encode()).hexdigest()
    try:
        with db.connect() as conn:
            matched = conn.execute("SELECT id FROM product_milestones WHERE id = ?", (milestone,)).fetchone()
        if matched:
            record("onboarding_completed", identity=identity, request=request, dedupe=identity.account["id"])
    except Exception:
        log.warning("Onboarding analytics unavailable")


def payment(account_id: str, reference: str) -> None:
    if not reference:
        return
    try:
        with db.connect() as conn:
            conn.execute("INSERT INTO account_payment_facts (account_id, first_confirmed_at, last_confirmed_at) VALUES (?, ?, ?) "
                "ON CONFLICT(account_id) DO UPDATE SET last_confirmed_at = excluded.last_confirmed_at", (account_id, store.now_iso(), store.now_iso()))
        record("payment_succeeded", account_id=account_id, dedupe=reference)
    except Exception:
        log.warning("Payment analytics unavailable")


def billing_audit(account_id: str, action_name: str, target: str, meta: dict) -> None:
    """Consume known provider-confirmed audit actions, never arbitrary metadata."""
    if action_name == "billing.activated":
        payment(account_id, str(meta.get("order_id") or meta.get("link_id") or ""))
    elif action_name == "billing.subscription_active" and meta.get("payment_id"):
        payment(account_id, str(meta["payment_id"]))
    elif action_name in {"billing.subscription_cancelled", "billing.subscription_ending", "billing.subscription_ended"}:
        record("subscription_cancelled", account_id=account_id, dedupe=str(meta.get("subscription_id", "")))


def error(route: str, method: str, status: int) -> None:
    # Route templates from FastAPI, never request paths/query strings or exceptions.
    try:
        if not route or len(route) > 160 or not re.fullmatch(r"[/A-Za-z0-9_{}.-]+", route):
            return
        with db.connect() as conn:
            conn.execute("INSERT INTO operations_errors (id, route, method, status, created_at) VALUES (?, ?, ?, ?, ?)",
                         (str(uuid.uuid4()), route, method[:10], status, store.now_iso()))
    except Exception:
        log.warning("Error counter unavailable")


class ClientEvent(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: uuid.UUID
    visitor_id: uuid.UUID
    event: Literal["landing_viewed", "page_viewed", "cta_clicked", "signup_started", "pricing_viewed", "client_error"]
    path: str = Field(max_length=80)
    feature: str = Field(default="", max_length=30)
    consent: Literal[True]

    @field_validator("consent", mode="before")
    @classmethod
    def explicit_consent(cls, value):
        if value is not True:
            raise ValueError("Explicit consent is required")
        return value


@router.get("/config")
def config():
    return {"enabled": enabled(), "retention_days": retention_days(), "session_replay": False}


@router.post("/events", status_code=202)
async def capture(request: Request):
    if not enabled() or request.headers.get("dnt") == "1" or request.headers.get("sec-gpc") == "1":
        return {"accepted": False}
    from app.usage import _client_key
    key, minute = _client_key(request), int(time.time() // 60)
    with _RATE_LOCK:
        for expired in [k for k, v in _RATE.items() if v[0] != minute]:
            del _RATE[expired]
        previous, count = _RATE.get(key, (minute, 0))
        if count >= 60 or (key not in _RATE and len(_RATE) >= 5000):
            raise HTTPException(429, "Analytics event limit reached.")
        _RATE[key] = (minute, count+1)
    raw = b""
    async for chunk in request.stream():
        raw += chunk
        if len(raw) > 2048:
            raise HTTPException(413, "Analytics event is too large.")
    from pydantic import ValidationError
    try:
        event = ClientEvent.model_validate_json(raw)
    except ValidationError:
        # Don't echo rejected input: it could contain a secret.
        raise HTTPException(422, "Use an allowed event and safe properties.")
    if event.path not in PUBLIC_PATHS or event.feature not in FEATURES:
        raise HTTPException(422, "Unknown analytics path or feature.")
    # Durable visitor limit; public metrics are observations, not verified identities.
    with db.connect() as conn:
        count = conn.execute("SELECT COUNT(*) AS n FROM product_events WHERE actor_id = ? AND source = 'client' AND created_at >= ?",
            (str(event.visitor_id), (datetime.now(timezone.utc)-timedelta(minutes=1)).isoformat(timespec="seconds"))).fetchone()["n"]
    if count >= 40:
        raise HTTPException(429, "Analytics event limit reached.")
    # Do not resolve sessions here: a public visitor cannot forge business events.
    record(event.event, source="client", actor_id=str(event.visitor_id), path=event.path,
           feature=event.feature, dedupe="client:" + str(event.id))
    return {"accepted": True}


class Feedback(BaseModel):
    model_config = ConfigDict(extra="forbid")
    category: Literal["idea", "problem", "other"]
    message: str = Field(min_length=5, max_length=2000)


@router.post("/feedback")
def feedback(req: Feedback, request: Request):
    identity = auth.require_session(auth.require_identity(request))
    if not req.message.strip():
        raise HTTPException(422, "Write a short message.")
    with db.connect() as conn:
        recent = conn.execute("SELECT COUNT(*) AS n FROM customer_feedback WHERE user_id = ? AND created_at > ?",
            (identity.user["id"], (datetime.now(timezone.utc)-timedelta(hours=1)).isoformat(timespec="seconds"))).fetchone()["n"]
        if recent >= 5:
            raise HTTPException(429, "You have sent five messages this hour. Please try again later.")
        conn.execute("INSERT INTO customer_feedback (id, account_id, user_id, category, message, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                     (store.new_id("fb"), identity.account["id"], identity.user["id"], req.category, req.message.strip(), store.now_iso()))
    record("feedback_submitted", identity=identity)
    return {"ok": True}
