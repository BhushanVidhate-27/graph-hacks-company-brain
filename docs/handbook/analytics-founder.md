# Analytics and founder operations

Implemented 2026-12-03. `/founder` is a private application surface, separate
from public marketing and workspace-owner administration. It reads the existing
SQL database; no paid analytics vendor or separate database is required.

## Access and MFA setup

1. Create/sign in to your ordinary Mapple account. Visit `/founder`; it shows
   your existing user ID without exposing any other account's data.
2. A trusted deployment operator grants **user IDs**, never email addresses or
   the public `owner` role. There is no default founder, email-based bootstrap,
   API-key access or browser-only authorization.
3. Generate a separate authenticator secret for that user, outside the repo:

   ```sh
   python scripts/founder_setup.py --user-id YOUR_EXISTING_USER_ID --output ~/mapple-founder-enrollment.json
   ```

   This writes a new file with mode 0600 and prints only its location. It does
   not change deployment settings or grant access. Import its secret/URI into
   your authenticator privately; never put the file, URI or secret in Git,
   screenshots, chat, analytics, documentation or a public QR service.
4. Set `HELIO_FOUNDER_USER_IDS` to comma-separated approved user IDs and
   `HELIO_FOUNDER_TOTP_SECRETS` to a JSON object mapping each ID to its own
   Base32 secret, using the deployment's secret manager. Merge existing entries
   when adding a second founder; do not replace another founder's secret.
5. Deploy/restart and sign in. Enter the six-digit authenticator code. SHA-1,
   six digits, 30-second steps and one adjacent step are supported. See
   [RFC 6238](https://www.rfc-editor.org/rfc/rfc6238) for the algorithm and vectors.

### Terminal steps after generating the enrollment file

Your file is `~/mapple-founder-enrollment.json`. Do not generate another key
if this file already exists. On this Mac, open it locally:

```sh
cd /Users/bhushan/Life/graph-hacks-company-brain
open -a TextEdit "$HOME/mapple-founder-enrollment.json"
```

In your authenticator, add a **time-based** account named **Mapple** using the
file's `authenticator_secret`. This is a setup key, not the six-digit login
code. The app then shows the rotating six-digit code. No SMS/phone number is
used. Keep this window/file private; never paste its contents into chat or Git.

The Render CLI is already authenticated on this Mac. Check its account and
workspace, then preview the two service-level changes without saving anything:

```sh
render whoami --output json
render workspace current --output json
.venv/bin/python scripts/founder_render.py --service srv-db9l2uom7kps73dq32q0
```

The intended workspace is **Bhushan's workspace** (`tea-db556b942hec73for94g`).
The helper checks service ownership against the active CLI workspace. It reads
the enrollment file and merges existing service-level founders, prints no
secret values, refuses accidental key rotation, and changes no other variables.
For founder variables managed by an environment group, maintain that group
instead; this helper is for service-level variables only.

To save and verify those two settings (this does **not** deploy):

```sh
.venv/bin/python scripts/founder_render.py --service srv-db9l2uom7kps73dq32q0 --apply
```

Mapple's Render instance now uses Neon PostgreSQL via `DATABASE_URL`. The
initial founder account was recreated with its enrolled user ID and the
authenticator was verified against the live dashboard on 2026-12-04. For any
future database migration, preserve user IDs so existing authenticator grants
still match. Saving environment variables takes effect on the next deploy.

Once durable storage and account migration are complete, deploy normally so
the saved variables become active (a restart does not pick up pending settings):

```sh
render deploys create srv-db9l2uom7kps73dq32q0 --confirm --wait --output json
curl --fail --silent --show-error https://helio-brain.onrender.com/ready
open https://helio-brain.onrender.com/founder
```

Sign in with the account whose user ID is in the enrollment file, then enter
the code displayed by the authenticator. The helper uses Render's
[individual environment-variable API](https://api-docs.render.com/reference/update-env-var)
and preserves unrelated keys; it never replaces the entire environment list.

The first visit on each browser requires the authenticator. A successful
challenge remembers that browser for up to 90 days and authorizes the current
session. A new password login on a remembered browser can open founder access
without another code. Signing out ends the current session. **Forget this
browser** removes its trust. Three failed passwords within 15 minutes revoke
trust across the founder's browsers and record a security event in the founder
audit table. Resetting the password or rotating the authenticator also
invalidates browser trust.

Codes cannot be reused. Five failed codes block further attempts for 15
minutes. Access requires the founder allowlist and a configured authenticator.
The browser token uses an HttpOnly, SameSite Strict cookie scoped to `/api`
and is Secure over HTTPS. PostgreSQL stores a digest of the token.

Store enrollment in an appropriate private vault; remove the temporary file
after enrollment. If an authenticator is lost, a deployment operator rotates
that user's secret. This invalidates the old browser grants. To permanently
revoke founder privileges, remove the allowlist entry and delete the user's
`founder_trusted_browsers` and `founder_sessions` rows.

## What the page provides

- Total users/accounts; active users who performed successful server-recorded
  brain actions in the selected UTC 7/30/90-day window.
- Paying accounts with a server-confirmed payment recorded since installation,
  and a currently active, unexpired paid plan. This is not a historical import.
- Zero-filled daily activity, feature counts and a signup cohort. Cohort
  milestones are independent percentages of newly instrumented accounts,
  not an ordered visitor conversion funnel.
- Consented browser page/CTA/pricing/signup observations. Random visitor IDs
  represent browsers, not verified people; bots and opt-outs affect the counts.
- Paginated account search by name/owner email, raw subscription status and
  audited suspension/restore. Suspension deletes member sessions and denies
  existing API keys while suspended. Restoring access re-enables existing
  unrevoked keys; it does not recreate sessions. Suspension never cancels billing.
  The current founder's account and other allowlisted founder accounts cannot
  be suspended from this page.
- Customer feedback from the signed-in account page, with open/resolved state.
  Submissions are bounded to 2,000 characters and five per user per hour.
- Manual expense entry/removal by month and currency, with separate currency
  totals. These are recorded costs, not automatically fetched provider bills.
- Captured one-time orders by currency in the selected period. Recurring
  invoices/refunds are not fully persisted; **MRR, ARR, margin, profit and churn
  rates are not fabricated**. Use the provider's ledger for complete finances.
- HTTP 5xx counts by FastAPI route template and the latest founder audit
  actions. No request bodies, concrete document IDs, exception messages or
  stack traces are collected by this error counter. Sentry and external uptime
  alerting remain separate future setup.

## Analytics privacy and event definitions

`HELIO_ANALYTICS_ENABLED=1` enables the browser opt-in mechanism, not automatic
consent. No browser event or random visitor ID is created before acceptance.
Decline is remembered; `/privacy#analytics` lets the visitor withdraw consent
and removes the local visitor ID. DNT/GPC suppress collection. Device mode
disables browser collection. Session replay and third-party autocapture are off.

Client events are limited to `page_viewed`, `landing_viewed`, `cta_clicked`,
`signup_started`, `pricing_viewed`, and `client_error`. Only an event UUID,
random visitor UUID, allowlisted pathname/feature and explicit boolean consent
are accepted. Unknown properties, full URLs, query strings and client-submitted
business events are rejected; rejected data is not echoed in validation errors.
Collection has a bounded per-process IP throttle plus a SQL visitor limit.
For multiple replicas, add an edge/shared rate limit before scaling.

Server events follow successful operations: `signup_completed`,
`onboarding_completed`, `feature_used`, `first_action_completed`,
`checkout_started`, `payment_succeeded`, `subscription_cancelled`, and
`feedback_submitted`. Activation is the first successful brain search returning
source passages, not an empty search or merely opening the dashboard. Source
onboarding completes when an activated user opens an original source, or the
existing server onboarding checklist reports complete. Payment provider
callbacks/webhooks produce payment events; a return URL cannot produce one.
Account creation, source activation, provider payment references and cancellation
milestones deduplicate through hashed durable keys, even after event expiry.

If consent is active, the browser's random ID may accompany authenticated API
calls to connect a signup/action to its browser. Server events otherwise use
the relevant user/account ID. These operational records remain independent of
optional browser analytics. Questions, documents, filenames, passwords, API
keys, tokens, card data, arbitrary properties and referrer URLs are excluded.
Feedback is intentional customer-submitted support text and is held separately,
not copied into analytics events. The form asks customers to omit secrets.

`HELIO_ANALYTICS_RETENTION_DAYS` defaults to 90, bounded 7–365. Event/error rows
older than the cutoff are removed during subsequent successful event writes.
No external scheduler is installed. Milestone hashes, confirmed-payment facts,
founder audit, feedback, expenses and ordinary operational records have separate
lifecycles; this setting does not delete them. Reports cannot reconstruct
expired events or events predating installation. Do not claim a complete
historical visitor-to-paid funnel from these partial observations.

## API and files

Public: `GET /api/analytics/config`, `POST /api/analytics/events`.
Signed-in sessions: `POST /api/analytics/feedback`.
Allowlisted founder sessions: `GET /api/founder/access`, `POST /unlock`, `/lock`.
Unlocked founder sessions: `GET /overview`, `/accounts`, `POST
/accounts/{account_id}/suspension`, `POST /expenses`, `DELETE /expenses/{id}`,
`POST /feedback/{id}` (all under `/api/founder`). All API responses are no-store.

Implementation: `app/analytics.py`, `app/founder.py`, the additive
`OPERATIONS_SCHEMA` in `app/db.py`, and `FounderPage.tsx`/`Analytics.tsx` in the
selected frontend. No existing account, cookie, payment or desktop identifier
is renamed. Back up the database before a release as usual; migrations only
add tables/indexes. An older binary can ignore the new tables on rollback.

Verification: `tests/test_founder_analytics.py` covers authorization, MFA, RFC
vector, replay/lockouts/expiry, consent, payload/rate limits, milestone dedupe,
cohorts, costs, feedback and suspension. `scripts/verify_postgres.py` also
exercises the founder schema, MFA, aggregates, search and expenses on a fresh
disposable PostgreSQL database. Browser QA uses synthetic accounts only.
Desktop/mobile browser checks pass for consent on/off and safe payloads,
denied owner access, MFA unlock/lock, customer suspension/restore, feedback,
expense create/remove and all five dashboard sections. The existing full
account/brain/key/payment-state browser workflow also passes.

The current operator's founder grant and authenticator key are managed in
Render. The founder dashboard reads live account data from Neon PostgreSQL.
AI and graph processing remain in mock mode.
