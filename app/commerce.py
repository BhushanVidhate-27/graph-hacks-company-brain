"""Authenticated billing read models and provider-confirmed payment reconciliation."""
from datetime import datetime, timezone
from urllib.parse import urlencode, urlparse
import os
import re

from fastapi import APIRouter, HTTPException, Request
from app import auth, billing, plans, razorpay, store

router = APIRouter(prefix="/api/billing")


def require_billing(request: Request):
    identity = auth.require_session(auth.require_identity(request))
    if identity.user.get("role") not in {"owner", "admin", "billing"}:
        raise HTTPException(403, "An account owner, admin or billing member must manage payments.")
    return identity


def return_url(value: str | None, base: str, fallback: str) -> str:
    if not value:
        return base + fallback
    candidate = urlparse(value)
    origin = urlparse(base)
    if (candidate.scheme, candidate.netloc) != (origin.scheme, origin.netloc) or candidate.username or candidate.password:
        raise HTTPException(422, "Payment return links must use this application's origin.")
    return value


def validate_checkout(request: Request, plan_id: str, trial: bool = False):
    identity = require_billing(request)
    if plan_id not in plans.PAID_PLANS:
        raise HTTPException(422, "Choose a valid paid plan.")
    if os.getenv("HELIO_ENV") == "production":
        if trial:
            raise HTTPException(400, "Contact Mapple to arrange a trial.")
        if not billing.checkout_ready():
            raise HTTPException(503, "Secure payments are not available on this deployment yet.")
    if identity.subscription.get("status") in {"active", "trialing"} and identity.plan != "free" and (
        identity.subscription.get("stripe_subscription_id") or store.get_active_payment_subscription(identity.account["id"])
    ):
        raise HTTPException(409, "Manage your existing subscription from billing before starting another.")
    return identity


def verify_captured_order(order: dict, payment_id: str) -> dict:
    if not re.fullmatch(r"pay_[A-Za-z0-9]{4,120}", payment_id):
        raise HTTPException(422, "Invalid payment reference.")
    payment, error = razorpay._request("GET", "/payments/" + payment_id)
    if error or not payment:
        raise HTTPException(502, "The payment provider could not confirm this payment. Check again shortly.")
    if payment.get("order_id") != order["id"] or int(payment.get("amount", -1)) != int(order["amount"]) or payment.get("currency") != order["currency"]:
        raise HTTPException(400, "The payment does not match this order.")
    if payment.get("status") != "captured":
        return {"ok": True, "state": "pending", "message": "Payment capture is pending. Your plan changes after confirmation."}
    result = razorpay.activate_order(order["id"], payment_id)
    return {"ok": True, "state": "confirmed", **(result or {})}


@router.get("/confirmation")
def confirmation(request: Request, session_id: str = "", order_id: str = ""):
    identity = require_billing(request)
    if session_id and order_id:
        raise HTTPException(422, "Use one payment reference.")
    if session_id:
        if not re.fullmatch(r"cs_[A-Za-z0-9_]{4,180}", session_id):
            raise HTTPException(422, "Invalid checkout reference.")
        checkout, error = billing._stripe_request("GET", "/checkout/sessions/" + session_id)
        if error or not checkout:
            raise HTTPException(502, "The payment provider could not confirm checkout. Please try again.")
        if (checkout.get("client_reference_id") or (checkout.get("metadata") or {}).get("account_id")) != identity.account["id"]:
            raise HTTPException(404, "Checkout not found.")
        if checkout.get("status") == "expired":
            return {"state": "failed", "message": "This checkout expired. Choose a plan to start a new checkout."}
        if checkout.get("status") != "complete" or checkout.get("payment_status") not in {"paid", "no_payment_required"}:
            return {"state": "pending", "message": "Payment is still being confirmed. Please check again shortly."}
        subscription_id = checkout.get("subscription")
        subscription, error = billing._stripe_request("GET", "/subscriptions/" + str(subscription_id)) if subscription_id else (None, "missing")
        if error or not subscription or subscription.get("status") not in {"active", "trialing"}:
            return {"state": "pending", "message": "Your subscription is awaiting confirmation."}
        plan_id = plans.plan_for_price(billing._subscription_price(subscription))
        if plan_id not in plans.PAID_PLANS:
            raise HTTPException(409, "The subscription uses an unrecognised plan. Contact Mapple.")
        store.set_stripe_customer(identity.account["id"], checkout.get("customer"))
        store.upsert_subscription(identity.account["id"], plan=plan_id, status=subscription["status"],
                                  stripe_customer_id=checkout.get("customer"), stripe_subscription_id=subscription_id,
                                  current_period_end=billing._iso_from_unix(subscription.get("current_period_end")),
                                  cancel_at_period_end=bool(subscription.get("cancel_at_period_end")))
        if checkout.get("payment_status") == "paid" and checkout.get("invoice"):
            from app.analytics import payment
            payment(identity.account["id"], str(checkout["invoice"]))
        return {"state": "confirmed", "plan": plan_id, "message": plans.get_plan(plan_id)["name"] + " is confirmed for your account."}
    if order_id:
        if not re.fullmatch(r"order_[A-Za-z0-9]{4,120}", order_id):
            raise HTTPException(422, "Invalid order reference.")
        order = razorpay.get_order(order_id)
        if not order or order["account_id"] != identity.account["id"]:
            raise HTTPException(404, "Payment order not found.")
        if order["status"] == "paid":
            return {"state": "confirmed", "plan": order["plan_id"], "message": "Your payment has been confirmed."}
        payments, error = razorpay._request("GET", "/orders/" + order_id + "/payments")
        if error:
            raise HTTPException(502, "Payment confirmation is unavailable. Please try again.")
        for payment in (payments or {}).get("items", []):
            if payment.get("status") == "captured":
                return verify_captured_order(order, payment["id"])
        return {"state": "pending", "message": "Payment is pending. Your plan changes after capture is confirmed."}
    return {"state": "pending", "message": "No checkout reference was supplied. View billing to check your current subscription."}


@router.get("/history")
def history(request: Request):
    identity = require_billing(request)
    customer = identity.account.get("stripe_customer_id")
    if billing.payment_provider() == "stripe" and customer:
        data, error = billing._stripe_request("GET", "/invoices?" + urlencode({"customer": customer, "limit": 20}))
        if error:
            raise HTTPException(502, "Payment history could not be loaded from the provider.")
        return {"items": [{"id": item["id"], "number": item.get("number"), "amount": item.get("amount_paid", 0),
                          "currency": item.get("currency", "usd"), "status": item.get("status", "unknown"),
                          "created_at": datetime.fromtimestamp(item["created"], timezone.utc).isoformat(),
                          "url": item.get("hosted_invoice_url")} for item in (data or {}).get("data", [])]}
    with store.connect() as conn:
        rows = conn.execute("SELECT id, amount, currency, status, created_at FROM payment_orders WHERE account_id = ? ORDER BY created_at DESC LIMIT 50",
                            (identity.account["id"],)).fetchall()
    items = [dict(row) for row in rows]
    subscriptions = store.list_payment_subscriptions(identity.account["id"])
    if billing.payment_provider() == "razorpay" and subscriptions:
        subscription_id = subscriptions[0]["id"]
        invoices, error = razorpay._request("GET", "/invoices?" + urlencode({"subscription_id": subscription_id, "count": 20}))
        if error:
            raise HTTPException(502, "Subscription payment history could not be loaded.")
        items.extend({"id": invoice["id"], "number": invoice.get("invoice_number"),
                      "amount": invoice.get("amount_paid", 0), "currency": invoice.get("currency", "INR"),
                      "status": invoice.get("status", "unknown"),
                      "created_at": datetime.fromtimestamp(invoice["created_at"], timezone.utc).isoformat(),
                      "url": invoice.get("short_url")} for invoice in (invoices or {}).get("items", [])
                     if invoice.get("subscription_id") == subscription_id)
    return {"items": sorted(items, key=lambda row: row["created_at"], reverse=True)}
