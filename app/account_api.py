"""Recovery, contact delivery and expiring account invitations."""
from datetime import datetime, timedelta, timezone
import hashlib
import os
import re
import secrets

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel, Field
from app import auth, db, founder, mailer, plans, store

router = APIRouter(prefix="/api")
ROLE_OPTIONS = {"admin", "editor", "reader", "billing", "validator", "contributor"}


def token_hash(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


def email(value: str) -> str:
    value = value.strip().lower()
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value):
        raise HTTPException(422, "Enter a valid email address.")
    return value


def app_url(request: Request) -> str:
    # No attacker-supplied forwarded host is used for emailed links.
    configured = os.getenv("HELIO_APP_URL", "").rstrip("/")
    if configured:
        return configured
    if os.getenv("HELIO_ENV") == "production":
        raise HTTPException(503, "Account email is unavailable.")
    return str(request.base_url).rstrip("/")


def owner(request: Request):
    identity = auth.require_session(auth.require_identity(request))
    if identity.user.get("role") not in {"owner", "admin"}:
        raise HTTPException(403, "Only an account owner or admin can manage invitations.")
    return identity


def throttle(request: Request, action: str):
    if not auth.login_allowed(request, action):
        raise HTTPException(429, "Too many requests. Please try again later.")
    auth.note_login_failure(request, action)


class EmailRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)


class ResetRequest(BaseModel):
    token: str = Field(min_length=20, max_length=200)
    password: str = Field(min_length=8, max_length=200)


class InviteRequest(EmailRequest):
    role: str = "reader"


class TokenRequest(BaseModel):
    token: str = Field(min_length=20, max_length=200)


class AcceptRequest(TokenRequest):
    name: str = Field(min_length=1, max_length=80)
    password: str = Field(min_length=8, max_length=200)


class ContactRequest(EmailRequest):
    name: str = Field(min_length=1, max_length=100)
    message: str = Field(min_length=3, max_length=6000)


@router.post("/contact")
def contact(req: ContactRequest, request: Request):
    throttle(request, "contact-delivery")
    address = email(req.email)
    if not mailer.configured():
        raise HTTPException(503, "This contact form is unavailable. Email contact.helio.brain@gmail.com directly.")
    try:
        mailer.send(os.getenv("HELIO_SUPPORT_EMAIL") or os.environ["HELIO_SMTP_FROM"], "Mapple website enquiry",
                    f"From: {req.name}\nEmail: {address}\n\n{req.message}", reply_to=address)
    except Exception:
        raise HTTPException(503, "Your message could not be delivered. Please try again or email Mapple.")
    return {"ok": True, "message": "Your message was delivered."}


@router.post("/auth/forgot-password")
def forgot(req: EmailRequest, request: Request):
    throttle(request, "account-recovery")
    address = email(req.email)
    if not mailer.configured():
        raise HTTPException(503, "Password recovery email is unavailable. Contact the deployment operator.")
    user = store.get_user_by_email(address)
    if user:
        token = secrets.token_urlsafe(32)
        now = store.now_iso()
        expires = (datetime.now(timezone.utc) + timedelta(minutes=30)).isoformat(timespec="seconds")
        with store.connect() as conn:
            conn.execute("UPDATE account_tokens SET used_at = ? WHERE user_id = ? AND purpose = 'password-reset' AND used_at IS NULL", (now, user["id"]))
            conn.execute("INSERT INTO account_tokens (token_hash, user_id, purpose, created_at, expires_at) VALUES (?, ?, ?, ?, ?)",
                         (token_hash(token), user["id"], "password-reset", now, expires))
        try:
            mailer.send(address, "Reset your Mapple password",
                        "Use this link within 30 minutes to reset your password:\n\n" + app_url(request) + "/reset-password#token=" + token +
                        "\n\nIf you did not request this, ignore this email.")
        except Exception:
            with store.connect() as conn:
                conn.execute("DELETE FROM account_tokens WHERE token_hash = ?", (token_hash(token),))
            raise HTTPException(503, "Recovery email could not be delivered. Please try again later.")
    return {"ok": True, "message": "If the account exists, a password reset link will be emailed."}


@router.post("/auth/reset-password")
def reset(req: ResetRequest, request: Request, response: Response):
    throttle(request, "password-reset")
    password_hash = auth.hash_password(req.password)
    now = store.now_iso()
    with store.connect() as conn:
        lock = " FOR UPDATE" if db.backend() == "postgres" else ""
        token = conn.execute("SELECT user_id FROM account_tokens WHERE token_hash = ? AND purpose = 'password-reset' AND used_at IS NULL AND expires_at > ?" + lock,
                             (token_hash(req.token), now)).fetchone()
        if not token:
            raise HTTPException(400, "This reset link is invalid or expired. Request a new one.")
        used = conn.execute("UPDATE account_tokens SET used_at = ? WHERE token_hash = ? AND used_at IS NULL", (now, token_hash(req.token)))
        if used.rowcount != 1:
            raise HTTPException(400, "This reset link has already been used.")
        conn.execute("UPDATE users SET password_hash = ? WHERE id = ?", (password_hash, token["user_id"]))
        founder.revoke_browser_trust(conn, token["user_id"])
        conn.execute("DELETE FROM sessions WHERE user_id = ?", (token["user_id"],))
        conn.execute("UPDATE account_tokens SET used_at = ? WHERE user_id = ? AND used_at IS NULL", (now, token["user_id"]))
    auth.clear_session_cookie(response)
    return {"ok": True, "message": "Password updated. Log in with your new password."}


@router.get("/team")
def team(request: Request):
    identity = owner(request)
    with store.connect() as conn:
        users = conn.execute("SELECT id, name, email, role FROM users WHERE account_id = ? ORDER BY created_at", (identity.account["id"],)).fetchall()
        pending = conn.execute("SELECT id, email, role, expires_at FROM workspace_members WHERE account_id = ? AND accepted_at IS NULL AND expires_at > ? ORDER BY created_at",
                               (identity.account["id"], store.now_iso())).fetchall()
    return {"members": [dict(row) for row in users], "invites": [dict(row) for row in pending]}


def invite(req: InviteRequest, request: Request):
    identity = owner(request)
    address = email(req.email)
    if req.role not in ROLE_OPTIONS:
        raise HTTPException(422, "Choose admin, editor, reader or billing.")
    if store.get_user_by_email(address):
        raise HTTPException(409, "That email already has a Mapple account. Use a different email for this invitation.")
    # Serialize invitation allocation per account so concurrent invites cannot exceed seats.
    with store.connect() as conn:
        if db.backend() == "postgres":
            conn.execute("SELECT id FROM accounts WHERE id = ? FOR UPDATE", (identity.account["id"],))
        now = store.now_iso()
        existing = conn.execute("SELECT id FROM workspace_members WHERE account_id = ? AND email = ? AND accepted_at IS NULL AND expires_at > ?",
                                (identity.account["id"], address, now)).fetchone()
        if existing:
            raise HTTPException(409, "A pending invitation already exists for this address.")
        users = conn.execute("SELECT COUNT(*) AS n FROM users WHERE account_id = ?", (identity.account["id"],)).fetchone()["n"]
        invites = conn.execute("SELECT COUNT(*) AS n FROM workspace_members WHERE account_id = ? AND accepted_at IS NULL AND expires_at > ?", (identity.account["id"], now)).fetchone()["n"]
        seats = plans.limit_for(identity.plan, "seats")
        if seats is not None and users + invites >= seats:
            raise HTTPException(403, f"This plan includes {seats} seat(s). Upgrade to add teammates.")
        token = secrets.token_urlsafe(32)
        record = {"id": store.new_id("invite"), "email": address, "role": req.role,
                  "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(timespec="seconds")}
        conn.execute("INSERT INTO workspace_members (id, account_id, email, role, token, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                     (record["id"], identity.account["id"], address, req.role, token_hash(token), record["expires_at"], now))
    url = app_url(request) + "/accept-invite#token=" + token
    delivered = False
    if mailer.configured():
        try:
            mailer.send(address, "Your Mapple invitation", f"You have been invited to {identity.account['name']}.\n\nCreate your account here within seven days:\n{url}")
            delivered = True
        except Exception:
            pass  # The owner can copy the link; never claim email was sent.
    store.audit(identity.account["id"], "team.invite", record["id"], {"email": address, "role": req.role}, actor=identity.user["id"])
    return {"ok": True, "invite": {**record, "invite_url": url}, "email_delivered": delivered}


@router.delete("/team/invites/{invite_id}")
def revoke_invite(invite_id: str, request: Request):
    identity = owner(request)
    with store.connect() as conn:
        conn.execute("DELETE FROM workspace_members WHERE id = ? AND account_id = ? AND accepted_at IS NULL", (invite_id, identity.account["id"]))
    return {"ok": True}


def valid_invite(conn, token: str, *, lock: bool = False):
    row = conn.execute("SELECT w.*, a.name AS account_name FROM workspace_members w JOIN accounts a ON a.id = w.account_id WHERE w.token = ? AND w.accepted_at IS NULL AND w.expires_at > ?" +
                       (" FOR UPDATE" if lock and db.backend() == "postgres" else ""), (token_hash(token), store.now_iso())).fetchone()
    if not row:
        raise HTTPException(400, "This invitation is invalid or expired.")
    return row


@router.post("/auth/invitation")
def preview_invitation(req: TokenRequest, request: Request):
    throttle(request, "invitation-preview")
    with store.connect() as conn:
        row = valid_invite(conn, req.token)
    return {"email": row["email"], "account_name": row["account_name"], "role": row["role"]}


@router.post("/auth/accept-invite")
def accept_invite(req: AcceptRequest, request: Request, response: Response):
    if not req.name.strip():
        raise HTTPException(422, "Enter your name.")
    throttle(request, "invitation-acceptance")
    password_hash = auth.hash_password(req.password)
    user_id = store.new_id("usr")
    with store.connect() as conn:
        invite = valid_invite(conn, req.token, lock=True)
        if conn.execute("SELECT id FROM users WHERE email = ?", (invite["email"],)).fetchone():
            raise HTTPException(409, "This email already has a Mapple account. Contact the account owner.")
        if conn.execute("UPDATE workspace_members SET accepted_at = ? WHERE id = ? AND accepted_at IS NULL", (store.now_iso(), invite["id"])).rowcount != 1:
            raise HTTPException(400, "This invitation has already been used.")
        subscription = conn.execute("SELECT plan, status FROM subscriptions WHERE account_id = ?", (invite["account_id"],)).fetchone()
        plan_id = subscription["plan"] if subscription and subscription["status"] in {"active", "trialing"} else "free"
        seats = plans.limit_for(plan_id, "seats")
        used = conn.execute("SELECT COUNT(*) AS n FROM users WHERE account_id = ?", (invite["account_id"],)).fetchone()["n"]
        if seats is not None and used >= seats:
            raise HTTPException(403, "This account no longer has a seat available. Contact the owner.")
        conn.execute("INSERT INTO users (id, account_id, email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                     (user_id, invite["account_id"], invite["email"], req.name.strip(), password_hash, invite["role"], store.now_iso()))
    auth.set_session_cookie(response, store.create_session(user_id), request)
    identity = auth.identity_for_user(store.get_user(user_id), "session")
    return auth.identity_payload(identity)
