"""Private founder operations: explicit user-ID grants plus session-bound TOTP.

An account's owner/admin role never grants platform access. Secrets stay in the
deployment environment. Business mutations are bounded and audited separately.
"""
from __future__ import annotations

import base64
from datetime import datetime, timedelta, timezone
import hashlib
import hmac
import json
import os
import secrets
import struct
import time
from typing import Literal

from fastapi import APIRouter, HTTPException, Query, Request, Response
from pydantic import BaseModel, ConfigDict, Field
from app import analytics, auth, db, store

router = APIRouter(prefix="/api/founder")
COOKIE = "mapple_founder"


def granted(user_id: str) -> bool:
    return user_id in {v.strip() for v in os.getenv("HELIO_FOUNDER_USER_IDS", "").split(",") if v.strip()}


def require_founder(request: Request, *, unlocked=True):
    identity = auth.require_session(auth.require_identity(request))
    if not granted(identity.user["id"]):
        raise HTTPException(403, "This page is restricted to Mapple founders.")
    if unlocked:
        with db.connect() as conn:
            row = conn.execute("SELECT user_id FROM founder_sessions WHERE token_hash = ? AND session_hash = ? AND user_id = ? AND expires_at > ?",
                (digest(request.cookies.get(COOKIE, "")), digest(request.cookies.get(auth.SESSION_COOKIE, "")), identity.user["id"], store.now_iso())).fetchone()
        if not row:
            raise HTTPException(403, "Unlock founder access with your authenticator.")
    return identity


def digest(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


def secret_for(user_id: str) -> bytes | None:
    try:
        value = json.loads(os.getenv("HELIO_FOUNDER_TOTP_SECRETS", "{}")).get(user_id, "").upper().replace(" ", "")
        decoded = base64.b32decode(value + "=" * (-len(value) % 8))
        return decoded if len(decoded) >= 20 else None
    except (ValueError, TypeError, AttributeError):
        return None


def totp(secret: bytes, counter: int) -> str:
    mac = hmac.new(secret, struct.pack(">Q", counter), hashlib.sha1).digest()
    offset = mac[-1] & 15
    code = (struct.unpack(">I", mac[offset:offset+4])[0] & 0x7fffffff) % 1_000_000
    return f"{code:06d}"


def audit(identity, action: str, target="", conn=None):
    values = (store.new_id("fa"), identity.user["id"], action, target, store.now_iso())
    if conn:
        conn.execute("INSERT INTO founder_audit (id, actor, action, target, created_at) VALUES (?, ?, ?, ?, ?)", values)
    else:
        with db.connect() as connection:
            connection.execute("INSERT INTO founder_audit (id, actor, action, target, created_at) VALUES (?, ?, ?, ?, ?)", values)


@router.get("/access")
def access(request: Request):
    identity = require_founder(request, unlocked=False)
    try:
        require_founder(request)
        unlocked = True
    except HTTPException:
        unlocked = False
    return {"unlocked": unlocked, "mfa_configured": secret_for(identity.user["id"]) is not None}


class Unlock(BaseModel):
    model_config = ConfigDict(extra="forbid")
    code: str = Field(pattern=r"^[0-9]{6}$")


@router.post("/unlock")
def unlock(req: Unlock, request: Request, response: Response):
    identity = require_founder(request, unlocked=False)
    user_id = identity.user["id"]
    secret = secret_for(user_id)
    if secret is None:
        raise HTTPException(503, "Founder MFA is not configured. Ask the deployment operator to configure your authenticator.")
    now = store.now_iso()
    invalid = False
    with db.connect() as conn:
        conn.execute("INSERT INTO founder_mfa (user_id) VALUES (?) ON CONFLICT(user_id) DO NOTHING", (user_id,))
        row = conn.execute("SELECT * FROM founder_mfa WHERE user_id = ?" + (" FOR UPDATE" if db.backend() == "postgres" else ""), (user_id,)).fetchone()
        if row["locked_until"] and row["locked_until"] > now:
            raise HTTPException(429, "Too many attempts. Try again in 15 minutes.")
        counter = int(time.time() // 30)
        match = next((n for n in (counter-1, counter, counter+1) if n > row["last_counter"] and hmac.compare_digest(totp(secret, n), req.code)), None)
        if match is None:
            failures = row["failures"] + 1 if not row["locked_until"] or row["locked_until"] > now else 1
            until = (datetime.now(timezone.utc)+timedelta(minutes=15)).isoformat(timespec="seconds") if failures >= 5 else None
            conn.execute("UPDATE founder_mfa SET failures = ?, locked_until = ? WHERE user_id = ?", (failures, until, user_id))
            audit(identity, "mfa.failed", conn=conn)
            invalid = True
        else:
            conn.execute("UPDATE founder_mfa SET last_counter = ?, failures = 0, locked_until = NULL WHERE user_id = ?", (match, user_id))
            token = secrets.token_urlsafe(32)
            conn.execute("DELETE FROM founder_sessions WHERE user_id = ? OR expires_at <= ?", (user_id, now))
            conn.execute("INSERT INTO founder_sessions (token_hash, session_hash, user_id, expires_at) VALUES (?, ?, ?, ?)",
                (digest(token), digest(request.cookies[auth.SESSION_COOKIE]), user_id, (datetime.now(timezone.utc)+timedelta(minutes=15)).isoformat(timespec="seconds")))
            audit(identity, "mfa.unlocked", conn=conn)
    # Commit failed attempts before returning an error; don't roll back lockouts.
    if invalid:
        raise HTTPException(401, "That code is invalid or was already used. Use the next authenticator code.")
    response.set_cookie(COOKIE, token, max_age=900, httponly=True, secure=auth.cookie_secure(request), samesite="strict", path="/api/founder")
    return {"ok": True}


@router.post("/lock")
def lock(request: Request, response: Response):
    identity = require_founder(request, unlocked=False)
    with db.connect() as conn:
        conn.execute("DELETE FROM founder_sessions WHERE user_id = ?", (identity.user["id"],))
    response.delete_cookie(COOKIE, path="/api/founder")
    return {"ok": True}


@router.get("/overview")
def overview(request: Request, days: int = Query(30, ge=7, le=90), expense_month: str | None = Query(None, pattern=r"^20\d{2}-(0[1-9]|1[0-2])$")):
    identity = require_founder(request)
    now = datetime.now(timezone.utc)
    # Include today, with all boundaries and labels in UTC.
    start = (now-timedelta(days=days-1)).replace(hour=0, minute=0, second=0, microsecond=0).isoformat(timespec="seconds")
    month = expense_month or now.strftime("%Y-%m")
    with db.connect() as conn:
        count = lambda sql, params=(): conn.execute(sql, params).fetchone()["n"]
        summary = {"users": count("SELECT COUNT(*) AS n FROM users"), "accounts": count("SELECT COUNT(*) AS n FROM accounts"),
            "active_users": count("SELECT COUNT(DISTINCT user_id) AS n FROM product_events WHERE source = 'server' AND event = 'feature_used' AND created_at >= ?", (start,)),
            "paying_accounts": count("SELECT COUNT(*) AS n FROM account_payment_facts p JOIN subscriptions s ON s.account_id = p.account_id WHERE s.plan <> 'free' AND s.status = 'active' AND (s.current_period_end IS NULL OR s.current_period_end > ?)", (store.now_iso(),)),
            "open_feedback": count("SELECT COUNT(*) AS n FROM customer_feedback WHERE status = 'open'"),
            "suspended_accounts": count("SELECT COUNT(*) AS n FROM account_controls WHERE suspended = 1")}
        events = conn.execute("SELECT event, source, COUNT(*) AS count, COUNT(DISTINCT actor_id) AS visitors FROM product_events WHERE created_at >= ? GROUP BY event, source ORDER BY count DESC", (start,)).fetchall()
        features = conn.execute("SELECT feature, COUNT(*) AS count FROM product_events WHERE source = 'server' AND event = 'feature_used' AND created_at >= ? GROUP BY feature ORDER BY count DESC", (start,)).fetchall()
        cohort = []
        for event in ("signup_completed", "onboarding_completed", "first_action_completed", "payment_succeeded"):
            n = count("SELECT COUNT(DISTINCT a.id) AS n FROM accounts a WHERE a.created_at >= ? AND EXISTS (SELECT 1 FROM product_events signup WHERE signup.account_id = a.id AND signup.event = 'signup_completed' AND signup.source = 'server') AND EXISTS (SELECT 1 FROM product_events e WHERE e.account_id = a.id AND e.source = 'server' AND e.event = ? AND e.created_at >= a.created_at)", (start, event))
            cohort.append({"event": event, "count": n})
        daily = conn.execute("SELECT SUBSTR(created_at, 1, 10) AS day, COUNT(*) AS count FROM product_events WHERE source = 'server' AND event = 'feature_used' AND created_at >= ? GROUP BY SUBSTR(created_at, 1, 10) ORDER BY day", (start,)).fetchall()
        # Only captured orders are money received. Recurring-provider invoices are
        # not persisted yet; don't invent MRR, currency conversions or profit.
        payments = conn.execute("SELECT currency, SUM(amount) AS amount_minor, COUNT(*) AS count FROM payment_orders WHERE status = 'paid' AND paid_at >= ? GROUP BY currency", (start,)).fetchall()
        expenses = conn.execute("SELECT * FROM founder_expenses WHERE month = ? ORDER BY created_at DESC LIMIT 100", (month,)).fetchall()
        expense_totals = conn.execute("SELECT currency, SUM(amount_minor) AS amount_minor FROM founder_expenses WHERE month = ? GROUP BY currency", (month,)).fetchall()
        feedback = conn.execute("SELECT id, account_id, category, message, status, created_at FROM customer_feedback ORDER BY created_at DESC LIMIT 50").fetchall()
        errors = conn.execute("SELECT route, method, status, COUNT(*) AS count, MAX(created_at) AS last_seen FROM operations_errors WHERE created_at >= ? GROUP BY route, method, status ORDER BY count DESC LIMIT 20", (start,)).fetchall()
        audit_rows = conn.execute("SELECT actor, action, target, created_at FROM founder_audit ORDER BY created_at DESC LIMIT 30").fetchall()
    counts = {row["day"]: row["count"] for row in daily}
    daily = [{"day": (now-timedelta(days=i)).strftime("%Y-%m-%d"), "count": counts.get((now-timedelta(days=i)).strftime("%Y-%m-%d"), 0)} for i in reversed(range(days))]
    audit(identity, "overview.read")
    return {"days": days, "since": start, "generated_at": store.now_iso(), "summary": summary, "events": events,
        "cohort": cohort, "daily": daily, "features": features, "payments": payments, "expenses": expenses,
        "expense_month": month, "expense_totals": expense_totals, "feedback": feedback, "errors": errors, "audit": audit_rows,
        "analytics": {"enabled": analytics.enabled(), "retention_days": analytics.retention_days(), "session_replay": False},
        "revenue_note": "Captured one-time orders only. Recurring invoices, refunds, MRR and profit are not calculated."}


@router.get("/accounts")
def accounts(request: Request, search: str = Query("", max_length=100), page: int = Query(1, ge=1, le=10000)):
    identity = require_founder(request)
    needle = "%" + search.strip().lower().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
    where = "WHERE LOWER(a.name) LIKE ? ESCAPE '\\' OR LOWER(u.email) LIKE ? ESCAPE '\\'"
    with db.connect() as conn:
        total = conn.execute("SELECT COUNT(*) AS n FROM accounts a JOIN users u ON u.account_id = a.id AND u.role = 'owner' " + where, (needle, needle)).fetchone()["n"]
        items = conn.execute("SELECT a.id, a.name, a.created_at, u.email, u.last_login_at, s.plan, s.status, s.cancel_at_period_end, COALESCE(c.suspended, 0) AS suspended "
            "FROM accounts a JOIN users u ON u.account_id = a.id AND u.role = 'owner' LEFT JOIN subscriptions s ON s.account_id = a.id "
            "LEFT JOIN account_controls c ON c.account_id = a.id " + where + " ORDER BY a.created_at DESC, a.id LIMIT 25 OFFSET ?", (needle, needle, (page-1)*25)).fetchall()
    audit(identity, "accounts.read")
    return {"items": items, "total": total, "page": page, "page_size": 25}


class Suspension(BaseModel):
    suspended: bool


@router.post("/accounts/{account_id}/suspension")
def suspend(account_id: str, req: Suspension, request: Request):
    identity = require_founder(request)
    if account_id == identity.account["id"]:
        raise HTTPException(409, "You cannot suspend your own founder account.")
    with db.connect() as conn:
        if not conn.execute("SELECT id FROM accounts WHERE id = ?", (account_id,)).fetchone():
            raise HTTPException(404, "Account not found.")
        # Protect all platform operators from accidental lockout.
        founders = conn.execute("SELECT id FROM users WHERE account_id = ?", (account_id,)).fetchall()
        if any(granted(u["id"]) for u in founders):
            raise HTTPException(409, "Remove founder access before suspending this account.")
        conn.execute("INSERT INTO account_controls (account_id, suspended) VALUES (?, ?) ON CONFLICT(account_id) DO UPDATE SET suspended = excluded.suspended", (account_id, int(req.suspended)))
        if req.suspended:
            conn.execute("DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE account_id = ?)", (account_id,))
        audit(identity, "account.suspend" if req.suspended else "account.restore", account_id, conn)
    return {"ok": True}


class Expense(BaseModel):
    model_config = ConfigDict(extra="forbid")
    category: Literal["hosting", "database", "ai", "email", "payments", "other"]
    amount_minor: int = Field(gt=0, le=1_000_000_000, strict=True)
    currency: Literal["INR", "USD", "EUR", "GBP"]
    month: str = Field(pattern=r"^20\d{2}-(0[1-9]|1[0-2])$")


@router.post("/expenses")
def expense(req: Expense, request: Request):
    identity = require_founder(request)
    record_id = store.new_id("cost")
    with db.connect() as conn:
        conn.execute("INSERT INTO founder_expenses (id, category, amount_minor, currency, month, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (record_id, req.category, req.amount_minor, req.currency, req.month, store.now_iso()))
        audit(identity, "expense.create", record_id, conn)
    return {"ok": True}


@router.delete("/expenses/{expense_id}")
def delete_expense(expense_id: str, request: Request):
    identity = require_founder(request)
    with db.connect() as conn:
        conn.execute("DELETE FROM founder_expenses WHERE id = ?", (expense_id,))
        audit(identity, "expense.delete", expense_id, conn)
    return {"ok": True}


class FeedbackState(BaseModel):
    status: Literal["open", "resolved"]


@router.post("/feedback/{feedback_id}")
def feedback_state(feedback_id: str, req: FeedbackState, request: Request):
    identity = require_founder(request)
    with db.connect() as conn:
        result = conn.execute("UPDATE customer_feedback SET status = ? WHERE id = ?", (req.status, feedback_id))
        if not result.rowcount:
            raise HTTPException(404, "Feedback not found.")
        audit(identity, "feedback." + req.status, feedback_id, conn)
    return {"ok": True}
