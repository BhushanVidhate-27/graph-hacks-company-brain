"""Isolated SQL-only tests. No providers, telemetry vendors or email are called."""
import base64
from datetime import datetime, timedelta, timezone
import json
import time
import uuid

import pytest
from fastapi.testclient import TestClient
from app import analytics, auth, db, founder, main, store


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("HELIO_DB_PATH", str(tmp_path / "founder.db"))
    monkeypatch.setenv("HELIO_ENV", "test")
    monkeypatch.setenv("HELIO_LOCAL_MODE", "0")
    monkeypatch.setenv("HELIO_COOKIE_SECURE", "0")
    monkeypatch.setenv("HELIO_ANALYTICS_ENABLED", "1")
    monkeypatch.setenv("HELIO_FOUNDER_USER_IDS", "")
    monkeypatch.setenv("HELIO_FOUNDER_TOTP_SECRETS", "{}")
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.setattr(main, "USE_MOCK", True)
    db._SCHEMA_READY.clear(); analytics._RATE.clear(); auth._FAILED_LOGINS.clear()
    with TestClient(main.app) as api:
        yield api
    db._SCHEMA_READY.clear()


def signup(client, email="founder@example.test"):
    r = client.post("/api/auth/signup", json={"name": "Test founder", "email": email, "password": "private-test-passphrase"})
    assert r.status_code == 200, r.text
    return r.json()


def grant(client, monkeypatch):
    me = signup(client)
    user_id = me["user"]["id"]
    key = b"founder-isolated-test-secret"
    monkeypatch.setenv("HELIO_FOUNDER_USER_IDS", user_id)
    monkeypatch.setenv("HELIO_FOUNDER_TOTP_SECRETS", json.dumps({user_id: base64.b32encode(key).decode()}))
    return me, key


def unlock(client, key):
    r = client.post("/api/founder/unlock", json={"code": founder.totp(key, int(time.time()//30))})
    assert r.status_code == 200, r.text
    return r


def login(client, password="private-test-passphrase"):
    return client.post("/api/auth/login", json={"email": "founder@example.test", "password": password})


def event(**changes):
    return {"id": str(uuid.uuid4()), "visitor_id": str(uuid.uuid4()), "event": "landing_viewed", "path": "/", "consent": True, **changes}


def test_platform_access_never_follows_tenant_owner_role(client):
    assert client.get("/api/founder/overview").status_code == 401
    owner = signup(client)
    assert owner["user"]["role"] == "owner"
    assert owner["founder"] is False
    for route in ["/access", "/overview", "/accounts"]:
        assert client.get("/api/founder"+route).status_code == 403
    assert client.post("/api/founder/unlock", json={"code": "123456"}).status_code == 403


def test_totp_rfc6238_vector():
    # RFC SHA-1 vector at Unix time 59: 8 digits 94287082 -> 6 digits 287082.
    assert founder.totp(b"12345678901234567890", 1) == "287082"


def test_founder_requires_configured_mfa_and_cookie_is_bound_to_session(client, monkeypatch):
    me, key = grant(client, monkeypatch)
    assert client.get("/api/auth/me").json()["founder"] is True
    assert client.get("/api/founder/access").json() == {"unlocked": False, "mfa_configured": True}
    assert client.get("/api/founder/overview").status_code == 403
    r = unlock(client, key)
    assert "HttpOnly" in r.headers["set-cookie"] and "SameSite=strict" in r.headers["set-cookie"]
    assert client.get("/api/founder/overview").status_code == 200
    other_token = store.create_session(me["user"]["id"])
    client.cookies.set(auth.SESSION_COOKIE, other_token, domain="testserver.local", path="/")
    assert client.get("/api/founder/overview").status_code == 403
    # A TOTP cannot mint a second session during the same 30-second window.
    assert client.post("/api/founder/unlock", json={"code": founder.totp(key, int(time.time()//30))}).status_code == 401


def test_known_browser_skips_mfa_on_next_password_login(client, monkeypatch):
    _, key = grant(client, monkeypatch)
    unlock(client, key)
    assert client.post("/api/auth/logout").status_code == 200
    assert client.get("/api/founder/overview").status_code == 401
    assert login(client).status_code == 200
    assert client.get("/api/founder/access").json()["unlocked"] is True
    assert client.get("/api/founder/overview").status_code == 200
    with TestClient(main.app) as unfamiliar:
        assert login(unfamiliar).status_code == 200
        assert unfamiliar.get("/api/founder/overview").status_code == 403


def test_suspicious_password_attempts_revoke_browser_trust(client, monkeypatch):
    _, key = grant(client, monkeypatch)
    unlock(client, key)
    with TestClient(main.app) as other:
        for _ in range(founder.LOGIN_RISK_THRESHOLD - 1):
            assert login(other, "wrong-test-password").status_code == 401
        assert client.get("/api/founder/access").json()["unlocked"] is True
        assert login(other, "wrong-test-password").status_code == 401
    assert client.get("/api/founder/overview").status_code == 403
    assert client.post("/api/auth/logout").status_code == 200
    assert login(client).status_code == 200
    assert client.get("/api/founder/access").json()["unlocked"] is False
    with db.connect() as conn:
        assert conn.execute("SELECT COUNT(*) AS n FROM founder_audit WHERE action = 'login.risk_detected'").fetchone()["n"] == 1


def test_rotating_authenticator_invalidates_remembered_browser(client, monkeypatch):
    me, key = grant(client, monkeypatch)
    unlock(client, key)
    replacement = base64.b32encode(b"founder-replacement-test-secret").decode()
    monkeypatch.setenv("HELIO_FOUNDER_TOTP_SECRETS", json.dumps({me["user"]["id"]: replacement}))
    assert client.get("/api/founder/overview").status_code == 403
    assert login(client).status_code == 200
    assert client.get("/api/founder/access").json()["unlocked"] is False


def test_mfa_failures_commit_and_lock_out_across_requests(client, monkeypatch):
    me, key = grant(client, monkeypatch)
    assert client.post("/api/founder/unlock", json={"code": "١٢٣٤٥٦"}).status_code == 422
    valid = {founder.totp(key, int(time.time()//30)+n) for n in [-1, 0, 1]}
    bad = next(f"{n:06d}" for n in range(10) if f"{n:06d}" not in valid)
    for _ in range(5):
        assert client.post("/api/founder/unlock", json={"code": bad}).status_code == 401
    assert client.post("/api/founder/unlock", json={"code": founder.totp(key, int(time.time()//30))}).status_code == 429
    with db.connect() as conn:
        assert conn.execute("SELECT failures FROM founder_mfa WHERE user_id = ?", (me["user"]["id"],)).fetchone()["failures"] == 5


def test_missing_mfa_and_revoked_grant_fail_closed(client, monkeypatch):
    me, key = grant(client, monkeypatch)
    monkeypatch.setenv("HELIO_FOUNDER_TOTP_SECRETS", "{}")
    assert client.post("/api/founder/unlock", json={"code": "123456"}).status_code == 503
    monkeypatch.setenv("HELIO_FOUNDER_TOTP_SECRETS", json.dumps({me["user"]["id"]: base64.b32encode(key).decode()}))
    unlock(client, key)
    monkeypatch.setenv("HELIO_FOUNDER_USER_IDS", "")
    assert client.get("/api/founder/overview").status_code == 403


def test_api_keys_never_reach_founder_even_with_valid_step_up(client, monkeypatch):
    me, key = grant(client, monkeypatch); unlock(client, key)
    secret, _ = store.create_api_key(me["account"]["id"], me["user"]["id"], "API")
    assert client.get("/api/founder/overview", headers={"Authorization": "Bearer "+secret}).status_code == 403


def test_lock_expiry_and_logout_revoke_founder_access(client, monkeypatch):
    me, key = grant(client, monkeypatch); unlock(client, key)
    with db.connect() as conn:
        conn.execute("UPDATE founder_trusted_browsers SET expires_at = ?", ((datetime.now(timezone.utc)-timedelta(seconds=1)).isoformat(),))
    assert client.get("/api/founder/overview").status_code == 403
    assert client.post("/api/founder/lock").status_code == 200
    assert client.get("/api/founder/access").json()["unlocked"] is False
    client.post("/api/auth/logout")
    assert client.get("/api/founder/overview").status_code == 401
    assert login(client).status_code == 200
    assert client.get("/api/founder/overview").status_code == 403
    with db.connect() as conn:
        assert conn.execute("SELECT COUNT(*) AS n FROM founder_sessions").fetchone()["n"] == 0


@pytest.mark.parametrize("changes", [{"event": "payment_succeeded"}, {"event": "signup_completed"}, {"path": "/?password=secret"}, {"path": "/founder"}, {"feature": "secret-key"}, {"properties": {"password": "secret"}}, {"consent": False}, {"consent": 1}])
def test_browser_cannot_spoof_business_events_or_send_sensitive_properties(client, changes):
    assert client.post("/api/analytics/events", json=event(**changes)).status_code == 422
    with db.connect() as conn:
        assert conn.execute("SELECT COUNT(*) AS n FROM product_events").fetchone()["n"] == 0


def test_client_events_dedupe_respect_privacy_and_disabled_device_mode(client, monkeypatch):
    item = event()
    for _ in range(2):
        assert client.post("/api/analytics/events", json=item).status_code == 202
    with db.connect() as conn:
        assert conn.execute("SELECT COUNT(*) AS n FROM product_events").fetchone()["n"] == 1
    for headers in [{"dnt": "1"}, {"sec-gpc": "1"}]:
        assert client.post("/api/analytics/events", json=event(), headers=headers).json()["accepted"] is False
    monkeypatch.setenv("HELIO_LOCAL_MODE", "1")
    assert client.get("/api/analytics/config").json()["enabled"] is False
    assert client.post("/api/analytics/events", json=event()).json()["accepted"] is False


def test_payload_and_per_visitor_rate_limits(client):
    assert client.post("/api/analytics/events", content=b"x"*2049).status_code == 413
    visitor = str(uuid.uuid4())
    for _ in range(40):
        assert client.post("/api/analytics/events", json=event(visitor_id=visitor)).status_code == 202
    assert client.post("/api/analytics/events", json=event(visitor_id=visitor)).status_code == 429


def test_action_retention_zero_filled_chart_and_real_cohort(client, monkeypatch):
    me, key = grant(client, monkeypatch); unlock(client, key)
    identity = auth.identity_for_user(store.get_user(me["user"]["id"]), "session")
    analytics.action(identity, "upload"); analytics.action(identity, "retrieve", activated=True)
    with db.connect() as conn:
        assert conn.execute("SELECT COUNT(*) AS n FROM product_events WHERE event = 'first_action_completed'").fetchone()["n"] == 1
        conn.execute("UPDATE product_events SET created_at = ? WHERE event = 'feature_used'", ((datetime.now(timezone.utc)-timedelta(days=100)).isoformat(),))
    analytics.record("feature_used", identity=identity, feature="question")
    data = client.get("/api/founder/overview?days=7").json()
    assert len(data["daily"]) == 7 and sum(r["count"] for r in data["daily"]) == 1
    assert data["summary"]["active_users"] == 1 and data["summary"]["paying_accounts"] == 0
    assert data["cohort"][0]["count"] == 1 and data["cohort"][2]["count"] == 1
    assert client.get("/api/founder/overview?days=10000").status_code == 422


def test_activation_requires_a_source_match_and_dedupe_survives_retention(client):
    import base64
    me = signup(client)
    brain = client.post("/api/brains/personal").json()["brain"]
    path = f"/api/brains/{brain['id']}"
    assert client.post(path+"/retrieve", json={"query": "no source"}).status_code == 200
    assert client.post(path+"/upload", json={"filename": "safe.md", "content_b64": base64.b64encode(b"The activation passphrase is crimson-maple.").decode()}).status_code == 200
    with db.connect() as conn:
        assert conn.execute("SELECT COUNT(*) AS n FROM product_events WHERE event = 'first_action_completed'").fetchone()["n"] == 0
    assert client.post(path+"/retrieve", json={"query": "crimson-maple"}).json()["results"]
    with db.connect() as conn:
        assert conn.execute("SELECT COUNT(*) AS n FROM product_events WHERE event = 'first_action_completed'").fetchone()["n"] == 1
    document_id = client.get(path+"/documents").json()["documents"][0]["id"]
    assert client.get(path+f"/documents/{document_id}/original").status_code == 200
    with db.connect() as conn:
        assert conn.execute("SELECT COUNT(*) AS n FROM product_events WHERE event = 'onboarding_completed'").fetchone()["n"] == 1
        conn.execute("DELETE FROM product_events WHERE event = 'first_action_completed'")
    assert client.post(path+"/retrieve", json={"query": "crimson-maple"}).json()["results"]
    with db.connect() as conn:
        assert conn.execute("SELECT COUNT(*) AS n FROM product_events WHERE event = 'first_action_completed'").fetchone()["n"] == 0


def test_payment_idempotence_and_unconfirmed_plans_not_counted_as_revenue(client, monkeypatch):
    me, key = grant(client, monkeypatch); unlock(client, key)
    store.upsert_subscription(me["account"]["id"], plan="starter", status="active")
    assert client.get("/api/founder/overview").json()["summary"]["paying_accounts"] == 0
    analytics.payment(me["account"]["id"], "captured_test_reference")
    analytics.payment(me["account"]["id"], "captured_test_reference")
    data = client.get("/api/founder/overview").json()
    assert data["summary"]["paying_accounts"] == 1 and data["payments"] == []
    assert next(row["count"] for row in data["events"] if row["event"] == "payment_succeeded") == 1


def test_feedback_costs_account_search_and_audited_mutations(client, monkeypatch):
    me, key = grant(client, monkeypatch); unlock(client, key)
    assert client.post("/api/analytics/feedback", json={"category": "idea", "message": "<script>plain text only</script>"}).status_code == 200
    assert client.post("/api/founder/expenses", json={"category": "hosting", "amount_minor": 129900, "currency": "INR", "month": datetime.now(timezone.utc).strftime("%Y-%m")}).status_code == 200
    assert client.post("/api/founder/expenses", json={"category": "hosting", "amount_minor": -1, "currency": "INR", "month": "2026-12"}).status_code == 422
    data = client.get("/api/founder/overview").json()
    assert data["expenses"][0]["amount_minor"] == 129900
    assert data["feedback"][0]["message"] == "<script>plain text only</script>"
    fid = data["feedback"][0]["id"]
    assert client.post("/api/founder/feedback/"+fid, json={"status": "resolved"}).status_code == 200
    assert client.delete("/api/founder/expenses/"+data["expenses"][0]["id"]).status_code == 200
    assert client.get("/api/founder/accounts?search=%25").json()["items"] == []
    assert client.get("/api/founder/accounts?search=founder").json()["total"] == 1
    assert client.post(f"/api/founder/accounts/{me['account']['id']}/suspension", json={"suspended": True}).status_code == 409
    assert client.get("/api/founder/overview").json()["summary"]["open_feedback"] == 0


def test_suspension_rejects_sessions_and_keys_but_preserves_billing(client, monkeypatch):
    me, key = grant(client, monkeypatch); unlock(client, key)
    customer = store.create_account_with_owner(account_name="Customer", email="customer@example.test", name="Customer", password_hash=auth.hash_password("long-passphrase"))
    cid = customer["account"]["id"]
    api_key, _ = store.create_api_key(cid, customer["user"]["id"], "Existing agent")
    token = store.create_session(customer["user"]["id"])
    assert client.post(f"/api/founder/accounts/{cid}/suspension", json={"suspended": True}).status_code == 200
    assert store.get_session(token) is None
    assert client.get("/api/brains", headers={"Authorization": "Bearer "+api_key}).status_code == 403
    assert store.get_subscription(cid)["plan"] == "free"
    assert client.post(f"/api/founder/accounts/{cid}/suspension", json={"suspended": False}).status_code == 200
    assert client.get("/api/brains", headers={"Authorization": "Bearer "+api_key}).status_code == 200


def test_error_counters_never_store_request_secrets(client, monkeypatch):
    me, key = grant(client, monkeypatch); unlock(client, key)
    analytics.error("/api/brains/{brain_id}/storage", "PUT", 503)
    analytics.error("/api/private?token=secret", "GET", 500)
    data = client.get("/api/founder/overview").json()
    assert data["errors"][0]["route"] == "/api/brains/{brain_id}/storage"
    assert "secret" not in json.dumps(data["errors"])
