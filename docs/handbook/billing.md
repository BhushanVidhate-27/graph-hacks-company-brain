# Billing, subscriptions and email

## Configure one launch payment provider

Select `PAYMENT_PROVIDER=stripe` or `razorpay`. Put secrets in deployment
environment storage, not Git or Notion. Test and live credentials/price IDs must
not be mixed. `/api/plans` reports whether checkout is ready; missing keys must
leave checkout unavailable rather than activating a demo paid plan.

| Provider | Required configuration |
| --- | --- |
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_STARTER`, `STRIPE_PRICE_PROFESSIONAL` |
| Razorpay | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`; monthly `RAZORPAY_PLAN_STARTER` / `PROFESSIONAL` and matching display prices |

Razorpay display prices are whole rupees; charge APIs use paise. Confirm the
provider Plan amount and interval against the selected product price. Current
fallback order purchases grant 30 days, not indefinite recurring access.

## Customer flow

`/pricing` → authenticated `/pay?plan=starter|professional` → provider checkout
→ `/payment/success` or `/payment/cancel` → `/billing`.

- An owner, admin or billing role manages purchases. API keys/readers do not.
- Return URLs are restricted to the configured application origin.
- Stripe completion requires paid/no-payment-required state and a valid active
  subscription/price mapping before confirmed fulfillment.
- Razorpay browser callbacks require HMAC verification and a server fetch to
  confirm captured amount, currency and account-owned order.
- Captured webhooks cannot grant a plan from payment notes alone. Orders must
  match stored purchase amounts; subscription IDs map to server-owned records.
- Pending callbacks do not display a confirmed purchase. Repeated confirmed
  callbacks do not extend one-time entitlement periods.
- `/billing` shows current plan and provider-backed/local payment history;
  Stripe portal and supported Razorpay cancellation manage recurring billing.

## Webhooks and staging proof

Configure the provider to deliver to `/api/stripe/webhook` or
`/api/razorpay/webhook` on the actual HTTPS origin. Verify signatures on raw
request bytes. A processing failure must remain retryable; do not acknowledge
an event as processed before its database work succeeds.

Before charging customers, record sandbox evidence for: success, failure,
abandonment, authorized-but-not-captured payment, duplicate/retried delivery,
renewal, cancellation at period end, expiry and refund. Decide downgrade,
upgrade/proration and refund entitlements explicitly; these are not all
automated by the current UI. Never enter real card details in test evidence.

Use the provider dashboard to reconcile disputed/refunded transactions until a
reviewed automated workflow exists. Keep one-time revenue separate from MRR.
Do not claim a receipt/invoice email was sent unless the provider/delivery log
confirms it.

## Email

`HELIO_SMTP_HOST`, `HELIO_SMTP_FROM`, `HELIO_SMTP_USERNAME`,
`HELIO_SMTP_PASSWORD`, `HELIO_SMTP_PORT` configure operator SMTP.
STARTTLS/587 is default; set `HELIO_SMTP_SSL=1` for implicit TLS/465.
`HELIO_SUPPORT_EMAIL` selects the support recipient.

Current delivery paths: password recovery, optional team invitation email,
contact requests and update/feedback requests using the contact endpoint.
Welcome, email verification, renewal reminder, dunning and cancellation emails
need additional lifecycle work. Requests for updates currently reach support;
they do not create a durable mailing-list subscription.

Password reset links expire after 30 minutes, are hashed at rest and single-use.
Resetting a password invalidates sessions. Invite links expire after seven
days and bind account, email and role. The owner can copy a link when email is
unavailable; the interface reports whether delivery occurred. Existing users
cannot be silently moved from another account.

Verify sender-domain SPF/DKIM/DMARC and actual inbox delivery in staging.
Do not place reset tokens or invitation links in analytics, public notes or logs.
