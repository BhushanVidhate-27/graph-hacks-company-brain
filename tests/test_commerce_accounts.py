"""Provider I/O and SMTP are stubbed. No real payments or email are sent."""
import hashlib
import hmac
import json
import re
import time
from urllib.parse import parse_qs, urlparse

import pytest
from fastapi.testclient import TestClient
from app import auth, billing, db, main, mailer, razorpay, store


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("HELIO_DB_PATH", str(tmp_path / "production-flows.db"))
    monkeypatch.setenv("HELIO_ENV", "test")
    monkeypatch.setenv("HELIO_LOCAL_MODE", "1")
    monkeypatch.setenv("HELIO_COOKIE_SECURE", "0")
    monkeypatch.setenv("HELIO_APP_URL", "http://testserver")
    monkeypatch.setenv("PAYMENT_PROVIDER", "stripe")
    for name in ("DATABASE_URL", "STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "HELIO_ALLOW_LOCAL_BILLING"):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setattr(main, "USE_MOCK", True)
    monkeypatch.setattr(mailer, "configured", lambda: False)
    db._SCHEMA_READY.clear()
    auth._FAILED_LOGINS.clear()
    with TestClient(main.app) as api:
        yield api
    db._SCHEMA_READY.clear()


def signup(client, address="owner@example.test"):
    response = client.post("/api/auth/signup", json={"name": "Owner", "email": address, "password": "long-test-password"})
    assert response.status_code == 200, response.text
    return response.json()


def signed_event(client, event, monkeypatch):
    raw = json.dumps(event).encode()
    monkeypatch.setenv("STRIPE_WEBHOOK_SECRET", "whsec_verification")
    timestamp = int(time.time())
    digest = hmac.new(b"whsec_verification", str(timestamp).encode() + b"." + raw, hashlib.sha256).hexdigest()
    return client.post("/api/stripe/webhook", content=raw, headers={"stripe-signature": f"t={timestamp},v1={digest}"})


def test_checkout_return_origin_and_plan_are_validated(client, monkeypatch):
    signup(client)
    called = []
    monkeypatch.setattr(billing, "build_checkout", lambda **data: called.append(data) or {"ok": True, "url": "https://checkout.stripe.com/session"})
    response = client.post("/api/billing/checkout", json={"plan": "starter", "success_url": "https://attacker.test/thanks"})
    assert response.status_code == 422 and not called
    assert client.post("/api/billing/checkout", json={"plan": "unknown"}).status_code == 422
    assert client.post("/api/billing/checkout", json={"plan": "starter"}).status_code == 200
    assert called[0]["success_url"] == "http://testserver/payment/success?session_id={CHECKOUT_SESSION_ID}"


def test_readers_and_api_keys_cannot_manage_payments(client):
    owner = signup(client)
    with store.connect() as conn:
        conn.execute("UPDATE users SET role = 'reader' WHERE id = ?", (owner["user"]["id"],))
    for path, data in [("/api/billing/checkout", {"plan": "starter"}), ("/api/billing/portal", {}), ("/api/razorpay/order", {"plan": "starter"}), ("/api/razorpay/cancel", {})]:
        assert client.post(path, json=data).status_code == 403
    assert client.get("/api/billing/history").status_code == 403
    with store.connect() as conn:
        conn.execute("UPDATE users SET role = 'owner' WHERE id = ?", (owner["user"]["id"],))
    key, _ = store.create_api_key(owner["account"]["id"], owner["user"]["id"], "Account automation")
    assert client.get("/api/billing/history", headers={"Authorization": "Bearer " + key}).status_code == 403


def test_unpaid_stripe_completion_does_not_upgrade(client, monkeypatch):
    owner = signup(client)
    result = signed_event(client, {"id": "evt_unpaid", "type": "checkout.session.completed", "data": {"object": {
        "client_reference_id": owner["account"]["id"], "metadata": {"plan": "professional"}, "payment_status": "unpaid"}}}, monkeypatch)
    assert result.status_code == 200
    assert result.json()["handled"] is False
    assert client.get("/api/auth/me").json()["plan"]["id"] == "free"


def test_webhook_failure_can_be_retried(client, monkeypatch):
    signup(client)
    def broken(_):
        raise RuntimeError("temporary database failure")
    monkeypatch.setattr(billing, "_apply_event", broken)
    with pytest.raises(RuntimeError):
        signed_event(client, {"id": "evt_retry", "type": "invoice.paid"}, monkeypatch)
    assert not store.webhook_seen("evt_retry")
    monkeypatch.setattr(billing, "_apply_event", lambda _: True)
    assert signed_event(client, {"id": "evt_retry", "type": "invoice.paid"}, monkeypatch).json()["handled"] is True
    assert store.webhook_seen("evt_retry")


def order(client, monkeypatch):
    owner = signup(client)
    monkeypatch.setenv("RAZORPAY_KEY_SECRET", "rzp_verification")
    with store.connect() as conn:
        conn.execute("INSERT INTO payment_orders (id, account_id, plan_id, amount, currency, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                     ("order_verification123", owner["account"]["id"], "starter", 150000, "INR", "created", store.now_iso()))
    signature = hmac.new(b"rzp_verification", b"order_verification123|pay_verification123", hashlib.sha256).hexdigest()
    return {"razorpay_order_id": "order_verification123", "razorpay_payment_id": "pay_verification123", "razorpay_signature": signature}


def test_razorpay_capture_and_amount_are_confirmed_server_side(client, monkeypatch):
    data = order(client, monkeypatch)
    payment = {"order_id": data["razorpay_order_id"], "id": data["razorpay_payment_id"], "amount": 150000, "currency": "INR", "status": "authorized"}
    monkeypatch.setattr(razorpay, "_request", lambda *args, **kwargs: (payment, None))
    response = client.post("/api/razorpay/verify", json=data)
    assert response.status_code == 200 and response.json()["state"] == "pending"
    assert client.get("/api/auth/me").json()["plan"]["id"] == "free"
    payment["status"] = "captured"
    payment["amount"] = 1
    assert client.post("/api/razorpay/verify", json=data).status_code == 400
    payment["amount"] = 150000
    assert client.post("/api/razorpay/verify", json=data).status_code == 200
    before = client.get("/api/auth/me").json()
    assert before["plan"]["id"] == "starter"
    assert client.post("/api/razorpay/verify", json=data).status_code == 200
    assert client.get("/api/auth/me").json()["subscription"]["current_period_end"] == before["subscription"]["current_period_end"]


def test_other_account_cannot_confirm_or_read_payment_history(client, monkeypatch):
    data = order(client, monkeypatch)
    client.post("/api/auth/logout")
    signup(client, "another@example.test")
    assert client.get("/api/billing/confirmation", params={"order_id": data["razorpay_order_id"]}).status_code == 404
    assert client.get("/api/billing/history").json()["items"] == []


def test_razorpay_webhook_cannot_upgrade_from_notes_or_underpayment(client, monkeypatch):
    data = order(client, monkeypatch)
    payment = {"id": "pay_small", "order_id": data["razorpay_order_id"], "amount": 1, "currency": "INR", "notes": {
        "account_id": client.get("/api/auth/me").json()["account"]["id"], "plan": "professional"}}
    def captured():
        return razorpay.handle_webhook(json.dumps({"event": "payment.captured", "payload": {"payment": {"entity": payment}}}).encode())
    assert "ignored" in captured()
    payment["order_id"] = "order_unknown"
    assert "ignored" in captured()
    assert client.get("/api/auth/me").json()["plan"]["id"] == "free"
    payment.update(order_id=data["razorpay_order_id"], amount=150000)
    assert "synced" in captured()
    assert client.get("/api/auth/me").json()["plan"]["id"] == "starter"


def test_recovery_expiring_single_use_tokens_invalidate_sessions(client, monkeypatch):
    signup(client)
    sent = []
    monkeypatch.setattr(mailer, "configured", lambda: True)
    monkeypatch.setattr(mailer, "send", lambda *args, **kwargs: sent.append(args))
    response = client.post("/api/auth/forgot-password", json={"email": "owner@example.test"})
    assert response.status_code == 200
    token = re.search(r"#token=([^\s]+)", sent[0][2]).group(1)
    with store.connect() as conn:
        row = conn.execute("SELECT token_hash FROM account_tokens").fetchone()
    assert row["token_hash"] != token
    assert client.post("/api/auth/reset-password", json={"token": token, "password": "new-long-test-password"}).status_code == 200
    assert client.get("/api/auth/me").json()["authenticated"] is False
    assert client.post("/api/auth/reset-password", json={"token": token, "password": "another-long-password"}).status_code == 400
    assert client.post("/api/auth/login", json={"email": "owner@example.test", "password": "long-test-password"}).status_code == 401
    assert client.post("/api/auth/login", json={"email": "owner@example.test", "password": "new-long-test-password"}).status_code == 200


def test_recovery_and_contact_never_pretend_email_was_sent(client):
    signup(client)
    assert client.post("/api/auth/forgot-password", json={"email": "owner@example.test"}).status_code == 503
    assert client.post("/api/contact", json={"email": "owner@example.test", "name": "Owner", "message": "Please help"}).status_code == 503


def test_invitation_acceptance_is_bound_to_email_account_role_and_expiry(client):
    owner = signup(client)
    assert client.post("/api/team/invite", json={"email": "reader@example.test", "role": "reader"}).status_code == 403
    store.upsert_subscription(owner["account"]["id"], plan="professional", status="active")
    invited = client.post("/api/team/invite", json={"email": "reader@example.test", "role": "reader"})
    assert invited.status_code == 200, invited.text
    assert invited.json()["email_delivered"] is False
    token = parse_qs(urlparse(invited.json()["invite"]["invite_url"]).fragment)["token"][0]
    guest = TestClient(main.app)
    accepted = guest.post("/api/auth/accept-invite", json={"token": token, "name": "Reader", "password": "reader-long-password"})
    assert accepted.status_code == 200, accepted.text
    assert accepted.json()["account"]["id"] == owner["account"]["id"]
    assert accepted.json()["user"]["email"] == "reader@example.test"
    assert accepted.json()["user"]["role"] == "reader"
    assert guest.post("/api/auth/accept-invite", json={"token": token, "name": "Reader", "password": "reader-long-password"}).status_code == 400
    assert guest.post("/api/team/invite", json={"email": "someone@example.test"}).status_code == 403
    assert guest.post("/api/billing/checkout", json={"plan": "starter"}).status_code == 403


def test_invitation_revocation_and_expiry(client):
    owner = signup(client)
    store.upsert_subscription(owner["account"]["id"], plan="professional", status="active")
    result = client.post("/api/team/invite", json={"email": "person@example.test"}).json()
    token = parse_qs(urlparse(result["invite"]["invite_url"]).fragment)["token"][0]
    assert client.delete("/api/team/invites/" + result["invite"]["id"]).status_code == 200
    assert client.post("/api/auth/invitation", json={"token": token}).status_code == 400
    result = client.post("/api/team/invite", json={"email": "expired@example.test"}).json()
    token = parse_qs(urlparse(result["invite"]["invite_url"]).fragment)["token"][0]
    with store.connect() as conn:
        conn.execute("UPDATE workspace_members SET expires_at = '2000-01-01T00:00:00+00:00' WHERE id = ?", (result["invite"]["id"],))
    assert client.post("/api/auth/invitation", json={"token": token}).status_code == 400


def test_stripe_confirmation_checks_account_payment_and_subscription(client, monkeypatch):
    owner = signup(client)
    monkeypatch.setenv("STRIPE_PRICE_STARTER", "price_starter")
    checkout = {"client_reference_id": owner["account"]["id"], "status": "complete", "payment_status": "unpaid", "subscription": "sub_test", "customer": "cus_test"}
    subscription = {"status": "active", "items": {"data": [{"price": {"id": "price_starter"}}]}, "current_period_end": int(time.time()) + 2592000}
    monkeypatch.setattr(billing, "_stripe_request", lambda method, path, *args: (checkout if path.startswith("/checkout") else subscription, None))
    response = client.get("/api/billing/confirmation", params={"session_id": "cs_test_complete"})
    assert response.json()["state"] == "pending"
    assert client.get("/api/auth/me").json()["plan"]["id"] == "free"
    checkout["payment_status"] = "paid"
    assert client.get("/api/billing/confirmation", params={"session_id": "cs_test_complete"}).json()["state"] == "confirmed"
    assert client.get("/api/auth/me").json()["plan"]["id"] == "starter"
    client.post("/api/auth/logout")
    signup(client, "other@example.test")
    assert client.get("/api/billing/confirmation", params={"session_id": "cs_test_complete"}).status_code == 404


def test_one_time_access_expires_and_duplicate_callbacks_do_not_extend_it(client, monkeypatch):
    data = order(client, monkeypatch)
    payment = {"id": data["razorpay_payment_id"], "order_id": data["razorpay_order_id"], "amount": 150000, "currency": "INR", "status": "captured"}
    monkeypatch.setattr(razorpay, "_request", lambda *args, **kwargs: (payment, None))
    assert client.post("/api/razorpay/verify", json=data).status_code == 200
    account = client.get("/api/auth/me").json()["account"]["id"]
    with store.connect() as conn:
        conn.execute("UPDATE subscriptions SET current_period_end = '2000-01-01T00:00:00+00:00' WHERE account_id = ?", (account,))
    assert client.get("/api/auth/me").json()["plan"]["id"] == "free"
    assert client.post("/api/razorpay/verify", json=data).status_code == 200
    assert client.get("/api/auth/me").json()["plan"]["id"] == "free"


def test_stripe_form_payload_is_urlencoded(monkeypatch):
    import httpx
    monkeypatch.setenv("STRIPE_SECRET_KEY", "sk_test_no_real_provider")
    real_client = httpx.Client
    captured = []
    def handler(request):
        captured.append(request)
        return httpx.Response(200, json={"url": "https://checkout.stripe.com/test"})
    monkeypatch.setattr(billing.httpx, "Client", lambda **kwargs: real_client(transport=httpx.MockTransport(handler), **kwargs))
    result, error = billing._stripe_request("POST", "/checkout/sessions", [("mode", "subscription"), ("line_items[0][price]", "price_123")])
    assert error is None and result["url"]
    assert b"line_items%5B0%5D%5Bprice%5D=price_123" in captured[0].content
