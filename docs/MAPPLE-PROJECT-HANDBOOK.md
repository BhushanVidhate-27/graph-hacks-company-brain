# Mapple — Complete Project Handbook

The product was renamed from Helio to Mapple on 2026-12-03. Legacy technical
identifiers are retained as described in [brand guidelines](brand-guidelines.md).

Prepared 2026-12-02 and updated 2026-12-04 after the hosted database cutover.
This is the single-file handoff for product, engineering, launch and maintenance.
It contains no production credentials or customer documents.

The maintained frontend and founder dashboard run on Render. Hosted accounts
and founder access use Neon PostgreSQL with pgvector. The service still uses
mock mode for AI and graph processing. Live payment validation, signed desktop
releases and Notion publication remain outstanding.

## Contents

1. [Work timeline and decisions](#work-timeline-and-decisions)
2. [Product and operating handbook](#product-and-operating-handbook)
3. [Feature register](#feature-register)
4. [Launch backlog and future plan](#launch-backlog-and-future-plan)
5. [Architecture and decisions](#architecture-and-decisions)
6. [API and integration guide](#api-and-integration-guide)
7. [Billing, subscriptions and email](#billing-subscriptions-and-email)
8. [Operations runbook](#operations-runbook)
9. [Security and data maintenance](#security-and-data-maintenance)
10. [QA, release history and maintenance](#qa-release-history-and-maintenance)
11. [Complete registered HTTP route inventory](#complete-registered-http-route-inventory)
12. [Backend function index](#backend-function-index)
13. [Coverage of your full SaaS suggestion list](#coverage-of-your-saas-launch-suggestions)
14. [Catalog defaults and operating costs](#catalog-defaults-and-operating-costs)
15. [Handoff and next release](#handoff-and-next-release)
16. [Analytics and founder release](#analytics-and-founder-release)

## Work timeline and decisions

This records the sequence supported by the conversation and source inspection.
Exact times are not known for every stage. It is not a fabricated commit history
or a claim that every pre-existing file was created during this session.

| Stage | Request or decision | Work / outcome |
| --- | --- | --- |
| 1 — Initial backend brief | Production app with Personal, Agent and Company brains; existing database clarified as none | Chose hosted PostgreSQL/pgvector as canonical data and FalkorDB as a rebuildable graph projection |
| 2 — Storage ownership | Minimize company storage costs; user-owned provider accounts | Implemented scoped B2/R2 bucket connections with encrypted application credentials; clarified that object storage does not eliminate database/compute costs |
| 3 — Authorization | Separate personal context, agent memory and company knowledge | Added independent brain workspaces, user-private personal access, role-restricted company writes and scoped agent keys |
| 4 — Source workflow | Deliver services after login | Added upload/extraction, canonical chunks, retrieval, original download and projection outbox; no customer demo data auto-seeded |
| 5 — Desktop | Mac and Windows access with local personal storage | Implemented local launcher/SQLite mode and packaging workflow; Mac development build exists; signed releases and Windows verification remain |
| 6 — First visual direction | Improve /me using /frontend and /helio-front as references | A redesign was developed, then rejected by the user |
| 7 — Design skills | Requested ui-skills, anti-purple-ui, consistent-border-radius and brand | Reviewed applicable guidance; retained Mapple identity and user layout constraints |
| 8 — UI reset | Restore /me and work in /helio-front | Restored tracked /me changes; selected /helio-front for subsequent work; no broad repository reset |
| 9 — Visual cleanup | Keep original layout; remove cinematic background, convergence section and blue traces | Added actual rotating brain rendering and logo-centre red styling; removed rejected home section |
| 10 — Footer refinement | Use the supplied rotating-ring asset without a border; minimal footer | Added rotating-ring.mp4 and moved full navigation directory to /pages |
| 11 — Site consistency | Reduce excessive page-start spacing; keep pages consistent | Tightened shared hero padding; retained common navigation, background and footer |
| 12 — Media controls | Disable video right-click; replace brain pause control with opacity adjustment | Added context-menu prevention and minimal Sun-triggered glow slider |
| 13 — Slider clarification | Slider must open upwards, be vertical, with red-bordered glass thumb | Implemented the clarified control; no popup instructions, percentage label or box |
| 14 — Initial status review | Asked what remained in the production repository | Identified deployment, actual account UI wiring, payments, recovery, invites and external verification work |
| 15 — Production integration authorized | “Do it and also the payment pages” | Connected selected frontend to real account/brain APIs; added account, workspace, recovery, team and billing/result routes |
| 16 — Payment hardening | Reliable paid access and result pages | Server verifies capture/amount/account binding; rejects metadata-only grants; duplicates do not extend one-time access; pending states remain pending |
| 17 — Delivery and deployment | Make integration concrete | Added SMTP delivery paths, environment examples, selected frontend Docker/desktop/CI build wiring and same-origin dev proxy |
| 18 — Database verification, Dec 2 | Verify real hosted database path | Disposable PostgreSQL check found 1536/384 vector mismatch; corrected new schema to 384; real migrations/retrieval/isolation/projection then passed |
| 19 — Regression verification, Dec 2 | Check the current implementation | Full backend suite: 1,132 passes; focused account/payment/brain suite: 58 passes; frontend build/typecheck/unit and application browser flow pass |
| 20 — Launch planning | Requested a good-additions/change list from general SaaS advice | Created Mapple-specific beta/paid-launch/later backlog with acceptance criteria; kept existing stack |
| 21 — Documentation request | Add Notion MCP and maintain all docs, features and plans there | Notion connector discovered and offered; installation/sign-in not confirmed; prepared versioned handbook for publication |
| 22 — Final handoff request | One file with complete timeline, function/features and future plan | This master file consolidates the handbook, current route inventory and public module function index |
| 23 — Render replacement, Dec 3 | Check service srv-db9l2uom7kps73dq32q0 and replace the old website | Refreshed access to the owning account; deployed revision 42642cd as dep-dc8fg4vf3r2c73ep32r0; verified public routes, auth boundary, asset hashes and browser behavior |
| 24 — Repository cleanup, Dec 3 | Keep the approved frontend and remove other versions | Removed frontend/ and me/ after live verification; archived historical notes; retired duplicate assets, unused visual experiments and obsolete scripts; preserved backend/data/tests and an external recovery copy |
| 25 — Product rename, Dec 3 | Rename Helio to Mapple | Updated the website, metadata, API/email/checkout copy, desktop artifact names and current documentation; kept existing data paths, cookies, API key prefixes, environment names, deployment URL and provider IDs compatible |
| 26 — Analytics and founder page, Dec 3 | Add analytics features and a founder workspace | Implemented consented first-party browser events, server activation/payment milestones, real reports, mandatory founder TOTP, account search/suspension, feedback, manual costs and safe error counters; real operator enrollment remains separate |
| 27 — Feedback and terminal setup, Dec 3 | Refine the feedback form and explain commands after enrollment generation | Added opaque responsive feedback layout, accessible category radios, draft preservation on error and character count. Added a Render CLI helper for founder settings |
| 28 — Hosted database and founder activation, Dec 4 | Start fresh with a persistent database and activate founder access | Initialized Neon PostgreSQL with pgvector, recreated the founder on the enrolled user ID, and deployed the feedback update. Verified live PostgreSQL readiness, login, authenticator unlock and the founder overview |
| 29 — Founder browser verification, Dec 4 | Ask for an authenticator code only when browser trust is missing or revoked | Recognize verified browsers for up to 90 days. Revoke browser trust after repeated failed passwords or a password reset and keep the founder grant tied to the signed-in session |

### Preserved product choices

- Three brain types, each with explicit permissions and storage explanation.
- User-owned originals in hosted buckets; local data in device mode.
- Existing React/TanStack + Python/FastAPI stack; no unnecessary framework rewrite.
- /helio-front is the sole maintained frontend; retired versions have an external recovery copy.
- Original selected layout, red palette, real brain asset, borderless red ring footer.
- Keep private knowledge out of analytics/error payloads and project documentation.
- No promise that cloud storage, model calls or all production operations remain free.

## Product and operating handbook

Reviewed: 2026-12-03. This is the documentation source prepared for publication
to Notion. The current frontend is live on Render; production database and
operational launch gates remain. See [the release record](repository-cleanup.md).
No production credentials or customer documents belong in this handbook.

### Start here

Mapple helps people, AI agents and teams retrieve knowledge from their own
sources. The first useful workflow is: create a brain, add a document, retrieve
a relevant passage, and open its original source.

| Page | What to maintain |
| --- | --- |
| [Feature register](#feature-register) | Shipped code, verification status, limitations |
| [Launch backlog and future plan](#launch-backlog-and-future-plan) | Priorities, acceptance criteria, dependencies |
| [Your full SaaS suggestion register](#coverage-of-your-saas-launch-suggestions) | All supplied categories, tools, events, metrics and 29 launch gates |
| [Architecture and decisions](#architecture-and-decisions) | Components, data flow, ownership, design decisions |
| [API and integration guide](#api-and-integration-guide) | Routes, authorization, agent integration |
| [Billing and email](#billing-subscriptions-and-email) | Checkout, webhooks, entitlements, recovery, delivery |
| [Operations runbook](#operations-runbook) | Deploy, monitor, restore, roll back, respond to incidents |
| [Security and data](#security-and-data-maintenance) | Isolation, credentials, privacy, outstanding controls |
| [QA, releases and maintenance](#qa-release-history-and-maintenance) | Test evidence, release gates, review cadence |

More detailed engineering references:
[production setup](production.md),
[database architecture](database-architecture.md),
[desktop builds](../desktop/README.md).

### Working rules

- Use statuses **Planned**, **In progress**, **Implemented**, **Locally verified**,
  **Verified in staging**, and **Live**. Implementation is not launch approval.
- Every task needs an accountable owner, priority, acceptance criteria, and
  evidence before moving to Done. Leave owner/date unset if not agreed.
- Update this source with code changes. When Notion is connected, publish the
  corresponding page changes and record their links below.
- Keep operational secrets in deployment secret storage. Only record variable
  names and references here. Use synthetic data in screenshots and examples.
- Customer-facing claims must match verified behavior. Do not publish invented
  customer counts, testimonials, uptime percentages or compliance claims.

### Suggested Notion structure

Create a private **Mapple — Product & Operations** parent page with the pages
above. Add a Tasks database with: title, area, status, priority, owner, milestone,
acceptance criteria, evidence link, and last reviewed date. Add an Incidents
database with severity, impact, timeline, owner, resolution and follow-up tasks.
Keep customer support records in an appropriately restricted location.

Public sharing is not required. Limit editing to maintainers and use read-only
access for reviewers. Notion publishing is pending the user's connector sign-in;
no Notion page IDs or publication links have been created yet.


---

## Feature register

Snapshot: 2026-12-02. “Implemented” means source exists; live provider validation
is listed separately. This is an internal inventory, not marketing copy.

| Area | Current behavior | State / remaining verification |
| --- | --- | --- |
| Public website | Original `/helio-front` layout, red identity, common brain background, responsive sections | Implemented; selected production build succeeds; content audit remains |
| Footer | Borderless rotating ring video, minimal navigation, `/pages` directory | Implemented; no old film thumbnail |
| Brain glow | Vertical range opens above bottom-right control; glass thumb with red border | Browser checks pass, including zero-glow pause and resume |
| Accounts | Email/password signup/login/logout, HttpOnly session cookie, account/usage page | Backend and selected frontend browser flow verified locally |
| Password recovery | Hashed, expiring, single-use reset links; reset invalidates existing sessions | Locally verified with SMTP stub; actual email delivery requires configuration |
| Email verification | Registration address ownership proof | Planned; do not call current accounts email-verified |
| Invitations | Role/email/account-bound invitation, expiry, revocation, seat checks, acceptance | Locally verified with provider delivery stubbed; existing users cannot join a second account |
| Personal brain | Sources private to the creating user, including within an account | Locally verified; cloud/device modes have different storage locations |
| Agent brain | Separate memory and a revocable key restricted to its brain | Locally verified; scoped keys available on Free |
| Company brain | Account knowledge, role-restricted writes | Locally verified; full enterprise identity controls not supplied |
| Uploads | PDF, DOCX, TXT, MD, CSV; up to 20 MB and 2 million extracted characters | Locally verified; scanned PDFs need OCR, malware scanning not included |
| Retrieval | Brain-scoped passages and authenticated original downloads | Locally verified on SQLite and real PostgreSQL/pgvector |
| Generated answers | Optional configured model synthesis; cited source extracts without a model key | Implementation exists; live model quality, reliability and cost require validation |
| Embeddings | Deterministic 384-dimensional hash vectors | Locally verified; trained semantic embeddings are future work |
| Original storage | Device files locally; scoped user-owned B2/R2 bucket in hosted mode | Provider credentials encrypted; provider I/O stubbed in tests; real bucket round trip required |
| Canonical database | SQLite for device; Neon PostgreSQL/pgvector for hosted application | Render readiness confirms PostgreSQL. Disposable PostgreSQL migration, upload, retrieval and isolation checks pass |
| Knowledge graph | FalkorDB projection rebuilt through a transactional SQL outbox | Real isolated graph projection check passes |
| Pricing | Backend plan catalog and configured payment provider prices | Implemented; actual provider prices must agree with displayed prices |
| Checkout | Stripe hosted checkout or Razorpay checkout/subscription flow | Implemented; disabled without required configuration |
| Payment result pages | Pending, success and cancel states backed by server confirmation | Backend provider-stub tests pass; no live transaction performed |
| Billing | Current entitlement, payment history, Stripe portal, Razorpay cancellation | Implemented; sandbox lifecycle and invoice delivery verification remain |
| Refunds / plan changes | Provider capabilities need an explicit product policy and integration tests | Partial; no claim of complete automated refund/proration support |
| Support forms | SMTP delivery with honest failure states | Implemented; unavailable until SMTP is configured |
| Status | Current backend readiness response | Implemented; external uptime history and alerting not configured |
| Desktop | Local FastAPI + SQLite packaged with chosen web frontend; build workflow | Development sources/build exist; unsigned, no verified Windows release or auto-update |
| Analytics / errors | First-party consented events, server milestones, usage/cohorts and safe 5xx counters | Implemented; no replay or external vendor; coverage/retention limits documented |
| Founder admin | `/founder`, explicit user-ID grants, TOTP on unrecognized or revoked browsers, real metrics, customer search, audited suspension, feedback and manual costs | Live operator login and authenticator unlock verified on Neon PostgreSQL |
| SEO | Page metadata exists in routes | Partial; verify production canonical URLs, sitemap, robots and social previews |
| Legal / trust | Public informational pages exist | Draft content; separate final terms/refund/cookie policies and operator details need review |
| Connectors | Existing integration APIs and adapters | Partial; advertise only individually verified connectors |

The current catalog defines Free, Starter, Professional and Enterprise. Consult
`app/plans.py` and `/api/plans` for limits. Do not duplicate stale plan prices
inside marketing components or promise unlimited resources without safeguards.


---

## Launch backlog and future plan

Use this ordered backlog for Mapple. It replaces generic stack shopping with
product-specific acceptance criteria. Costs and provider free allowances are
not guaranteed; set explicit operating budgets.

### Before inviting beta users

| ID | Add / change | Done when |
| --- | --- | --- |
| B01 | Complete selected frontend and backend release wiring | Built `/helio-front` is served by production/desktop packaging; signup → workspace → original download passes in browser |
| B02 | First-source onboarding | A new user can choose a brain, connect required storage, upload a source and retrieve a cited passage in under five minutes; progress reflects actual server state |
| B03 | Honest public product copy | Placeholder testimonials, employer/team claims, support addresses and unverified service promises are removed or verified; broken/dead pages are handled |
| B04 | Complete the page directory | Account/workspace/recovery links work; obsolete waitlist wording removed; terms and cookie policy are not misleading duplicate privacy links |
| B05 | Configure staging PostgreSQL, graph worker and bucket | Migration/retrieval/isolation pass; bucket write/read/delete and original download work with scoped real credentials |
| B06 | Configure transactional email | Recovery and invitation emails arrive; SPF/DKIM/DMARC checked; support submission failures remain visible; reset token does not appear in logs |
| B07 | Handle empty/loading/failure states | Slow network, upload rejection, failed retrieval, expired session and exhausted quota show clear next actions on mobile and keyboard |
| B08 | Private error monitoring and uptime alerts | Frontend/backend synthetic exception reaches operator; `/ready` failure alerts; no documents, prompts, credentials or cookies leak |
| B09 | Define beta boundaries | Publish supported formats, storage ownership, local/hosted differences, connector limitations and a working support channel |

### Before taking recurring payments

| ID | Add / change | Done when |
| --- | --- | --- |
| P01 | Choose one launch payment provider | Test keys, price/Plan IDs and webhook secret match the same environment; product prices and billing periods match checkout |
| P02 | Exercise the full billing lifecycle | Sandbox success, failure, delayed/duplicate webhook, renewal, cancellation, expiry, refund and permitted plan changes have recorded expected outcomes |
| P03 | Publish billing policies | Refund, cancellation, renewal, tax/invoice and support terms match actual provider/product behavior |
| P04 | Backups and restoration | Encrypted off-host SQL, originals and credential-key backup is restored into a spare environment and checked; recovery objectives agreed |
| P05 | Release and rollback rehearsal | Staging migration, deploy, smoke check and compatible rollback completed; destructive schema changes have a recovery path |
| P06 | Configure and exercise founder access | Operator login and authenticator verified on Render against PostgreSQL. Production suspension and recovery exercises remain pending |
| P07 | Account lifecycle and privacy | Email verification, account deletion/export, retention and token/session revocation are implemented and documented across SQL, originals, graph and backups |
| P08 | Abuse and spending controls | Shared rate limiting, upload/storage quotas, inference timeouts, concurrency limits, per-account spend cap and operator AI kill switch are exercised |
| P09 | Domain and security review | HTTPS/cookies/CSP/cross-origin controls tested on target domain; dependency/secret scans and authorization regression suite pass |
| P10 | Production legal review | Actual operator/contact details, privacy, terms, refund and cookie treatment reviewed for the business and markets served; no unsupported compliance claims |

### Measure and improve after a usable beta

- First-party analytics now supplies consent, retention, safe events and private
  reports. Validate beta cohorts before adding PostHog or another overlapping
  vendor. Session replay remains disabled.
- Track `landing_viewed`, `cta_clicked`, `signup_started`, `signup_completed`,
  `brain_created`, `source_uploaded`, `first_action_completed`,
  `pricing_viewed`, `checkout_started`, `payment_succeeded`,
  `subscription_cancelled`, and `feedback_submitted`. Activation means the
  first successful retrieval from a user's uploaded source. Payment events
  originate from confirmed server state and need deduplication.
- Use only event IDs, coarse feature/brain kind and plan identifiers. Exclude
  questions, extracted text, filenames, tokens, passwords, API keys and payment
  details. Decide whether anonymous visitor IDs may be linked after login.
- Track visitor → signup → first source → first useful retrieval → paid.
  Compare drop-off and retention by cohort; do not confuse sample data with metrics.
- Verify Search Console, public sitemap, canonical URLs, robots rules, page
  titles/descriptions, share cards and mobile performance. Exclude private app
  routes and token pages from search indexing.
- Add persistent in-app feedback and a changelog. Interview the first 3–5 beta
  users and fix their largest blockers before adding more landing sections.

### Future product investment

1. Trained semantic embeddings with versioned re-indexing and a real relevance
   evaluation set; keep original-source citations and permissions intact.
2. Reliable connectors with incremental sync, retries, deletion propagation,
   rate-limit handling and clear connection health. Verify one at a time.
3. OCR, ingestion jobs with progress, safe parsing and malware handling for
   uploaded originals; cost controls must precede broad expansion.
4. Better agent SDK/MCP examples, scoped capabilities, key expiry and rotation.
   Validate against real agent clients before claiming universal compatibility.
5. Enterprise controls driven by customer demand: SSO, MFA, granular membership,
   audit export, explicit data-region and retention settings.
6. Signed/notarized Mac builds, signed Windows installer, secure auto-updates,
   backup/export and explicit local-to-hosted sync. Never silently upload local
   personal data.
7. Customer-approved testimonials, educational content and lifecycle emails once
   there are real customers and consent choices to support them.

Keep React/TanStack + FastAPI + PostgreSQL + FalkorDB. A framework/auth rewrite,
multiple analytics vendors, elaborate revenue charts and broad connector claims
do not take priority over the first successful customer workflow.


---

## Architecture and decisions

### Component map

| Component | Purpose | Source |
| --- | --- | --- |
| Selected web app | Public pages, account, workspace and billing | `helio-front/src` |
| HTTP API | Session/API-key auth, brains, uploads, retrieval, billing | `app/main.py`, `app/brain_api.py`, `app/account_api.py`, `app/commerce.py` |
| Canonical data | Accounts, authorization, extracted knowledge, jobs, outbox | `app/db.py`, `app/store.py`, `app/knowledge_store.py` |
| Retrieval | Workspace-scoped matching with pgvector where available | `app/pipeline.py`, `app/retrieval.py` |
| Original files | Private device files or user-owned B2/R2 objects | `app/object_storage.py`, `app/vault.py` |
| Graph projection | FalkorDB derived from canonical SQL outbox | `app/graph_sync.py`, `app/graph.py` |
| Desktop | Local-only backend and bundled web assets | `desktop/launcher.py`, `desktop/helio.spec` |
| Deployment | HTTPS proxy, migrations, API, worker and data services | `Dockerfile`, `deploy/docker-compose.yml`, `deploy/Caddyfile` |

### Main data flow

1. A session identifies user and account; selected brain resolves to an
   authorized workspace. Personal ownership is checked separately.
2. An upload is validated, original bytes stored in the configured destination,
   and text extracted into canonical document/chunk records.
3. Knowledge mutations and projection work are committed through SQL/outbox
   boundaries. Worker failures can be retried without treating FalkorDB as the
   only copy of knowledge.
4. Retrieval filters account and workspace before returning passages. Opening
   an original repeats authorization; possession of a document ID is insufficient.
5. Payment authorization is separate. Provider state can change entitlements;
   a frontend success URL cannot grant a paid plan.

### Decisions to preserve

- PostgreSQL is hosted source of truth; FalkorDB is rebuildable. User object
  storage is not a replacement for the account/search database.
- SQLite and local originals support device mode. A local desktop account is
  separate from a hosted account; automatic sync does not exist.
- Use user-owned bucket application keys, never provider login credentials.
  Mapple does not create free provider accounts on behalf of users or guarantee
  that usage remains free.
- Preserve `/helio-front` as the sole frontend. Retired `/frontend` and `/me`
  source has a recovery copy outside the repository; do not recreate parallel apps.
- The brain is a native WebGL rendering of the existing asset, with reduced
  motion/fallback behavior. The footer uses `/media/rotating-ring.mp4`.
- Keep provider secrets on the backend and use same-origin browser API calls.
- Current embeddings are `helio-hash-384`, not a trained semantic model.
  PostgreSQL's new schema stores 384-dimensional vectors. A pre-existing
  1536-dimensional installation needs a reviewed re-index migration; changing
  the new-table DDL alone does not migrate old vector columns.

### Boundaries and scale

The built-in password limiter is per process. Multiple replicas need a shared
edge/service limit. SQL schema initialization currently performs idempotent DDL;
separating migration and restricted API roles needs deployment support, not
just a new username. Table owners can bypass ordinary PostgreSQL RLS, so explicit
tenant filters remain essential.

Budget for database/worker/compute/backups even with user-owned originals.
Measure query and ingestion cost before autoscaling. Avoid storing complete
private content in application logs or monitoring payloads.


---

## API and integration guide

All paths below are relative to the Mapple origin. JSON requests use
`Content-Type: application/json`. Browser calls include the session cookie.
Agent calls use `Authorization: Bearer <key>` over HTTPS. Never embed secrets
in URLs. Consult the running FastAPI schema for the complete request contract.

| Method / path | Purpose / access |
| --- | --- |
| `POST /api/auth/signup` | Create account: name, email, password |
| `POST /api/auth/login` | Start session: email, password |
| `POST /api/auth/logout` | Revoke current session |
| `GET /api/auth/me` | Authentication, account, subscription, usage and plan |
| `POST /api/auth/forgot-password` | Request email reset; SMTP required |
| `POST /api/auth/reset-password` | Consume token, set password, revoke sessions |
| `GET /api/brains` | List brains visible to this identity |
| `POST /api/brains/{personal,agent,company}` | Create/open included brain of that kind |
| `GET /api/brains/{id}/documents` | List this brain's documents |
| `POST /api/brains/{id}/upload` | Upload `{filename, content_b64}`; write authorization required |
| `POST /api/brains/{id}/retrieve` | Search `{query}`; return passages and provenance |
| `GET /api/brains/{id}/documents/{doc}/original` | Download authorized original |
| `PUT /api/brains/{id}/storage` | Connect/rotate user-owned storage; interactive authorized session |
| `GET /api/storage/providers` | Current mode and available storage options |
| `POST /api/brains/{agentId}/keys` | Create a scoped key; plaintext shown once |
| `GET /api/keys` / `DELETE /api/keys/{id}` | List/revoke authorized keys |
| `POST /ask` | Question + optional brain_id; SSE result stream and quota enforcement |
| `GET /api/team` | Owner/admin team and invitations |
| `POST /api/team/invite` | Owner/admin expiring invitation; email and role |
| `POST /api/auth/accept-invite` | Token + name + password; server binds account/email/role |
| `POST /api/contact` | Deliver bounded support message through SMTP |
| `GET /api/plans` | Public plan catalog and checkout readiness |
| `GET /api/billing/history` | Account payment records; billing-authorized session |
| `GET /api/billing/confirmation` | Server-confirm provider result, not browser plan selection |
| `GET /ready` | Readiness for monitoring; SQL and graph checks in hosted mode |

Billing details and webhook configuration are in [Billing and email](#billing-subscriptions-and-email).

### Integration example

Create an Agent brain in `/workspace`, generate its key, then store that key in
the agent host's secret manager. Send a POST to
`/api/brains/AGENT_BRAIN_ID/retrieve` with a body such as
`{"query":"release decision"}`. Use returned passages with their provenance.
Revoke the key in the same brain when the integration is retired.

The key cannot access personal/company brains or manage billing, credentials,
invitations or other keys. Treat unauthorized/not-found results as failure;
never retry against a different brain as an implicit fallback.

Handle non-2xx responses, expired sessions, 413/422 upload errors, 429 throttles
and unavailable dependencies. Retry only safe/idempotent operations; do not
repeat a purchase blindly. Do not log request authorization, reset/invite
tokens, source text or original file contents.


---

## Billing, subscriptions and email

### Configure one launch payment provider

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

### Customer flow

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

### Webhooks and staging proof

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

### Email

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


---

## Operations runbook

### Deploy

Use [production.md](production.md) for complete commands and configuration.
Run schema migrations before API/worker startup. Build `/helio-front`; deployed
static output must include `.output/public/_shell.html`. The Docker image
serves these assets through the Python application. Vite development proxies
`/api`, `/ask`, `/ready` and `/health` to the configured local backend.

Before deployment: review the diff, back up data/credential key, run checks,
validate Compose configuration and record the candidate revision/image digest.
After deployment: check containers, `/ready`, signup/login, a brain upload and
authorized original download with a disposable staging account. Verify worker
outbox progress. Record the revision, time, operator and evidence.

Never publish SQL/FalkorDB ports to the public internet. Caddy terminates HTTPS.
Keep production mock mode, anonymous queries, server-disk fallback and local
billing disabled. Startup configuration checks do not replace a security review.

### Monitor

| Signal | Action |
| --- | --- |
| `/ready` fails | Check SQL and graph connectivity, process logs, disk and recent deployment |
| Uploads fail | Check bucket key scope/expiry, original storage availability, file limits and SQL errors |
| Retrieval empty | Confirm selected brain/account, successful extraction and chunk records before blaming model quality |
| Outbox backs up | Check worker health and last error; retry after fixing cause; preserve canonical SQL |
| Checkout pending | Inspect provider capture/subscription state and signed webhook processing; never manually trust redirect parameters |
| Recovery email fails | Check SMTP configuration and delivery logs without exposing reset links |
| Cost spikes | Restrict expensive endpoints/inference at provider/edge; revoke compromised keys; preserve evidence |

Configure an external uptime monitor and private frontend/backend error alerts.
Do not log authorization headers, session cookies, bucket keys, payment details,
private prompts or document content. The public readiness endpoint alone is not
an uptime history or SLA.

### Backup and restore

Back up canonical PostgreSQL, original objects/device files and credential
encryption keys. A database backup without the encryption key cannot reconnect
stored provider credentials. Named Docker volumes are not independent backups.

Schedule encrypted off-host backups and choose retention/recovery objectives.
Restore into an isolated spare database, validate users and authorized source
retrieval/download, then verify graph projection recovery. Record duration and
result. Do not test destructive restoration against production.

FalkorDB is derived data; use SQL/outbox recovery described in
`docs/database-architecture.md`. Preserve original locations when changing
storage: connecting a new destination does not migrate previous files.

### Rollback and incident response

Keep a known-good immutable image and compatible schema. Reverting code does
not reverse data migrations. For a breaking migration, use the reviewed
restore/forward-fix plan and assess writes since the backup.

For an incident: record start time and impact, assign an owner, contain the
failure, preserve restricted evidence, restore service, verify a user workflow,
and record root cause/follow-ups. Notify users through an approved support
channel when appropriate; do not expose one customer's incident details to
another account. A security incident may require credential/session revocation
and professional/legal assessment based on actual impact.

### Credential rotation

Create scoped replacement provider keys, save and verify the new connection,
then revoke the old key. For `HELIO_CREDENTIAL_KEYS`, prepend the new Fernet key
and retain old keys while stored ciphertext still needs them. Automatic
re-encryption is not implemented. Never discard the only decryption key.


---

## Security and data maintenance

### Existing controls

- Signed-in identities and account/workspace predicates protect reads and writes.
- Personal brains require the creating user's session. Agent keys are scoped
  and revocable; billing and credential management require interactive roles.
- Passwords use scrypt hashing; sessions use HttpOnly cookies and production
  requires secure cookies/HTTPS. Password resets invalidate existing sessions.
- Bucket credentials use authenticated encryption and are not returned in API
  responses. Storage endpoint validation restricts supported HTTPS provider forms.
- Cross-origin unsafe browser requests are rejected. Account API responses use
  no-store; uploads have size/format/extracted-text bounds.
- Payment callbacks/webhooks require server verification and account binding.
- Canonical persistence, outbox projection and startup guards have automated
  coverage. These controls are not an independent security certification.

### Required work before broad paid launch

1. Shared/edge request throttling and bot controls on auth/contact/upload/query;
   exercise concurrency and spending limits. Current throttling is per process.
2. Email verification and complete account deletion/export/retention flows.
3. Separate operator authorization and MFA; workspace owner is not platform admin.
4. Dependency/secret scanning, least-privilege deployment roles and staging
   authorization regression checks. Ordinary RLS is bypassed by table owners.
5. Restore-tested encrypted backups, incident ownership and recovery objectives.
6. Uploaded-file threat handling and parser hardening appropriate to exposure.
7. Review any additional model/analytics/error vendors and document what data
   leaves the app, retention settings and subprocessors before enabling them.

### Data map

| Data | Location | Handling |
| --- | --- | --- |
| User identity and account membership | Canonical SQL | Restricted account/admin APIs |
| Session and reset/invite tokens | Hashed token records in SQL | Never publish raw links; expire/revoke appropriately |
| Original documents | Device or user/company bucket | Authorize download; document bucket retention/versioning |
| Extracted text and vectors | Canonical SQL | Workspace scoped; not “only in the user's bucket” |
| Graph projection | FalkorDB | Derived scoped knowledge; rebuild from canonical records |
| Provider credentials | Encrypted SQL values | Master encryption keys in deployment secret storage |
| Billing references | SQL and payment provider | Never collect card/PAN details in Mapple forms |
| Support requests | Configured support mailbox | Limit access and define retention |
| Analytics/error data | Planned external services | Exclude sensitive content by default |

Deletion must cover SQL documents/chunks, originals and applicable object
versions, graph projection, integration caches and key/session revocation.
Explain backup retention and legal billing-record exceptions accurately. Do
not promise immediate universal deletion until this process exists and is tested.

Use placeholder/synthetic examples in Notion. Do not copy `.env`, private keys,
database URLs with passwords, production logs or customer documents into docs.


---

## QA, release history and maintenance

### Recorded evidence

| Check | Result as of 2026-12-02 |
| --- | --- |
| Account/payment/brain focused backend suite | 58 tests pass; provider HTTP and SMTP stubbed |
| Disposable PostgreSQL/pgvector check | Pass: migrations, upload, retrieval, isolation, scoped keys and real graph projection |
| Selected frontend production build | Pass, including deployable SPA shell |
| Frontend type checking and unit test | Pass; one existing frontend unit test |
| Full backend suite | 1,132 tests pass against SQLite and an isolated live FalkorDB graph |
| Application browser flow | Pass: signup/login/logout, separate brains, upload/search/original, scoped key/revocation, unconfigured checkout, untrusted success URL, mobile route widths |
| Visual behavior browser flow | Pass: original hero, shared brain, vertical upward-opening glow slider, zero-opacity pause/resume, lazy borderless ring video, context-menu prevention and reduced motion |
| Production Compose configuration | Validates with synthetic local environment values; no public deployment performed |
| Real payment, SMTP and bucket services | Not verified with production credentials; no actual charges/emails sent during tests |
| Render release, Dec 4 | Revision `930d412` deployed as `dep-dc9afkh7lnhs73ddq4lg`. Verified PostgreSQL readiness and founder password plus authenticator access. AI and graph processing still use mock mode |
| Signed desktop installer | Not released; previous unsigned local artifacts archived outside the repo |
| GitHub CI, Dec 3 release | Backend, frontend and Linux Docker build pass for revision 42642cd; see the cleanup/release record |

Use actual logs/revision references for a release. Avoid copying a historical
pass onto an untested new change. The integration scripts use disposable/local
data; never point destructive test setup at a production database.

### Release checklist

- [ ] Review candidate diff, outstanding risk and migration compatibility.
- [ ] Run focused backend tests, full appropriate regression suite and disposable
  PostgreSQL/graph verification.
- [ ] Build/typecheck/test `/helio-front`; verify desktop/mobile and keyboard flows.
- [ ] Test signup/login, invite/reset, separate brains, upload/retrieval/download,
  scoped key creation/revocation, checkout failure/pending/success and billing.
- [ ] Verify SMTP, real bucket and payment sandbox behavior in staging.
- [ ] Check legal/support copy, private-route indexing and monitoring privacy.
- [ ] Confirm backup restore and rollback evidence before paid launch.
- [ ] Record revision/image, deployment configuration references and owner.
- [ ] Deploy, smoke test, watch alerts and publish an accurate changelog.

### Maintenance cadence

| Frequency | Work |
| --- | --- |
| Each release | Tests, migration review, docs/feature status, smoke checks |
| Daily during beta | Support issues, errors, readiness, failed ingestion/payments |
| Weekly | Activation/drop-off feedback, cost/usage, outbox backlog, dependency alerts |
| Monthly | Restore drill, permission/key review, retention cleanup, roadmap decisions |
| After an incident | Postmortem with corrective tasks and regression evidence |

### Minimal founder dashboard specification

Show real accounts/users, successful first-source activation, active accounts,
failed ingestion, query usage, confirmed subscriptions and support feedback.
Separate recurring MRR from one-time revenue. Expenses and gross margin require
actual cost inputs. Add audited suspension/feature controls only with explicit
server operator permissions and MFA. An account owner's page must not expose
other tenants. Avoid invented metrics or charts before data exists.

### Current change record

- Selected `/helio-front` for deployment and desktop asset packaging while
  preserving the requested layout, logo-red palette and minimal ring footer.
- Added real account/workspace/payment/recovery/team UI backed by the API.
- Added server-confirmed billing history/result handling and SMTP support paths.
- Fixed new PostgreSQL vector schema size to match the 384-dimensional pipeline.
- Tightened payment capture/order mapping and tested duplicate/underpaid events.
- Prepared this handbook and launch backlog for Notion publication.

Notion sync is manual for now. After connection, store real page URLs in the
handbook index and update corresponding pages whenever a behavior changes.
No automatic documentation synchronization or scheduled maintenance is enabled.


## Complete registered HTTP route inventory

Updated for the selected API modules on 2026-12-03. Some legacy routes have
additional plan/role gates or are disabled in production; route registration
alone does not guarantee availability or a finished frontend. Consult the
handler and live API schema for request/response details.

| Method | Path | Handler |
| --- | --- | --- |
| GET | `/api/analytics/config` | `analytics.config` |
| POST | `/api/analytics/events` | `analytics.capture` |
| POST | `/api/analytics/feedback` | `analytics.feedback` |
| GET | `/api/founder/access` | `founder.access` |
| POST | `/api/founder/unlock` | `founder.unlock` |
| POST | `/api/founder/lock` | `founder.lock` |
| GET | `/api/founder/overview` | `founder.overview` |
| GET | `/api/founder/accounts` | `founder.accounts` |
| POST | `/api/founder/accounts/{account_id}/suspension` | `founder.suspend` |
| POST | `/api/founder/expenses` | `founder.expense` |
| DELETE | `/api/founder/expenses/{expense_id}` | `founder.delete_expense` |
| POST | `/api/founder/feedback/{feedback_id}` | `founder.feedback_state` |
| GET | `/ready` | `main.readiness` |
| GET | `/health` | `main.health` |
| POST | `/ask` | `main.ask` |
| POST | `/api/auth/signup` | `main.signup` |
| POST | `/api/auth/login` | `main.login` |
| POST | `/api/auth/logout` | `main.logout` |
| GET | `/api/auth/me` | `main.me` |
| GET | `/api/plans` | `main.plans_catalog` |
| GET | `/api/usage` | `main.usage_summary` |
| GET | `/api/keys` | `main.list_keys` |
| POST | `/api/keys` | `main.create_key` |
| DELETE | `/api/keys/{key_id}` | `main.revoke_key` |
| GET | `/api/integrations/providers` | `main.integration_providers` |
| GET | `/api/integrations` | `main.list_integrations` |
| POST | `/api/integrations` | `main.create_integration` |
| PATCH | `/api/integrations/{integration_id}` | `main.update_integration` |
| DELETE | `/api/integrations/{integration_id}` | `main.delete_integration` |
| POST | `/api/integrations/{integration_id}/test` | `main.test_integration` |
| POST | `/api/integrations/{integration_id}/import` | `main.import_integration` |
| POST | `/api/agents/connect` | `main.connect_agent_route` |
| GET | `/api/integrations/runs` | `main.list_import_runs` |
| POST | `/api/knowledge/proposals` | `main.create_proposal_route` |
| POST | `/api/knowledge/upload` | `main.upload_knowledge` |
| GET | `/api/knowledge/proposals` | `main.list_proposals_route` |
| POST | `/api/knowledge/proposals/{pid}/review` | `main.review_proposal_route` |
| GET | `/api/knowledge/facts` | `main.list_facts_route` |
| POST | `/api/knowledge/retrieve` | `main.retrieve_knowledge` |
| POST | `/api/team/invite` | `main.invite_route` |
| GET | `/api/audit` | `main.audit_route` |
| POST | `/mcp` | `main.mcp_route` |
| GET | `/api/onboarding` | `main.get_onboarding` |
| POST | `/api/onboarding` | `main.update_onboarding` |
| GET | `/api/repo/settings` | `main.repo_settings` |
| GET | `/api/repo/issues` | `main.repo_issues` |
| GET | `/api/repo/pulls` | `main.repo_pulls` |
| GET | `/api/repo/items` | `main.repo_items` |
| GET | `/api/billing/setup` | `main.billing_setup` |
| GET | `/api/billing/me` | `main.billing_me` |
| POST | `/api/billing/checkout` | `main.billing_checkout` |
| POST | `/api/billing/portal` | `main.billing_portal` |
| POST | `/api/razorpay/order` | `main.razorpay_order` |
| POST | `/api/razorpay/verify` | `main.razorpay_verify` |
| POST | `/api/razorpay/cancel` | `main.razorpay_cancel` |
| GET | `/api/razorpay/callback` | `main.razorpay_callback` |
| POST | `/api/razorpay/webhook` | `main.razorpay_webhook` |
| POST | `/api/stripe/webhook` | `main.stripe_webhook` |
| GET | `/api/storage/providers` | `brain_api.storage_providers` |
| GET | `/api/brains` | `brain_api.list_brains` |
| POST | `/api/brains` | `brain_api.create_company` |
| POST | `/api/brains/{kind}` | `brain_api.create_brain` |
| GET | `/api/brains/{brain_id}/documents` | `brain_api.documents` |
| GET | `/api/brains/{brain_id}/documents/{document_id}/original` | `brain_api.original_document` |
| POST | `/api/brains/{brain_id}/upload` | `brain_api.upload` |
| POST | `/api/brains/{brain_id}/retrieve` | `brain_api.retrieve` |
| GET | `/api/brains/{brain_id}/storage` | `brain_api.storage` |
| PUT | `/api/brains/{brain_id}/storage` | `brain_api.connect_storage` |
| POST | `/api/brains/{brain_id}/keys` | `brain_api.agent_key` |
| POST | `/api/contact` | `account_api.contact` |
| POST | `/api/auth/forgot-password` | `account_api.forgot` |
| POST | `/api/auth/reset-password` | `account_api.reset` |
| GET | `/api/team` | `account_api.team` |
| DELETE | `/api/team/invites/{invite_id}` | `account_api.revoke_invite` |
| POST | `/api/auth/invitation` | `account_api.preview_invitation` |
| POST | `/api/auth/accept-invite` | `account_api.accept_invite` |
| GET | `/api/billing/confirmation` | `commerce.confirmation` |
| GET | `/api/billing/history` | `commerce.history` |

## Backend function index

Public module-level functions, extracted from the implementation. Private helpers,
class methods and generated frontend internals are omitted. File/module names
are exact; descriptions are source docstrings when present, not claims of live
service validation. Feature behavior and limitations are covered above.

### app/main.py

- `answer_question()` — THE seam.  Mocks in, real graph out — one branch, one line to delete. (line 368)
- `stream_answer()` — Yield the trail first, then the answer. (line 494)
- `lifespan()` (line 583)
- `protect_browser_requests()` (line 630)
- `readiness()` (line 650)
- `health()` — Liveness + which branch we are on.  Bhushan's deploy hits this. (line 665)
- `ask()` — Frozen contract: POST /ask -> SSE stream of {answer, trail[], stale[]}. (line 676)
- `signup()` — Create an account and its owner, then sign the owner in. (line 761)
- `login()` (line 801)
- `logout()` (line 826)
- `me()` — Return the signed-in identity, or an explicit anonymous response. (line 835)
- `plans_catalog()` (line 858)
- `usage_summary()` (line 866)
- `list_keys()` (line 875)
- `create_key()` (line 881)
- `revoke_key()` (line 903)
- `integration_providers()` (line 918)
- `list_integrations()` (line 924)
- `create_integration()` (line 931)
- `update_integration()` (line 956)
- `delete_integration()` (line 977)
- `test_integration()` (line 986)
- `import_integration()` (line 1006)
- `connect_agent_route()` (line 1027)
- `list_import_runs()` (line 1043)
- `create_proposal_route()` (line 1054)
- `upload_knowledge()` (line 1063)
- `list_proposals_route()` (line 1083)
- `review_proposal_route()` (line 1089)
- `list_facts_route()` (line 1100)
- `retrieve_knowledge()` (line 1106)
- `invite_route()` (line 1118)
- `audit_route()` (line 1122)
- `mcp_route()` — Minimal MCP surface (B3): tools/list exposes narrow read-only graph tools. (line 1128)
- `get_onboarding()` (line 1161)
- `update_onboarding()` (line 1167)
- `repo_settings()` — Return the configured GitHub repository for the current process. (line 1185)
- `repo_issues()` — Return open (or requested) issues and pull requests for the connected repo. (line 1199)
- `repo_pulls()` — Return open (or requested) pull requests for the connected repo. (line 1215)
- `repo_items()` — Return issues and pull requests together for the connected repo. (line 1231)
- `billing_setup()` — Publicly describe the Stripe setup for a SaaS operator. (line 1240)
- `billing_me()` (line 1247)
- `billing_checkout()` — Create a Stripe Checkout Session for a paid plan. (line 1255)
- `billing_portal()` (line 1280)
- `razorpay_order()` — Create a Razorpay Order for the in-app /pay checkout. (line 1292)
- `razorpay_verify()` — Verify Checkout's HMAC response, then activate the account. (line 1311)
- `razorpay_cancel()` — Cancel the signed-in account's monthly subscription (default: at period end). (line 1332)
- `razorpay_callback()` (line 1350)
- `razorpay_webhook()` (line 1375)
- `stripe_webhook()` — Stripe webhook. Verifies the Stripe-Signature header against (line 1400)

### app/brain_api.py

- `storage_providers()` (line 41)
- `list_brains()` (line 48)
- `create_company()` (line 55)
- `create_brain()` (line 60)
- `documents()` (line 68)
- `original_document()` (line 80)
- `upload()` (line 99)
- `retrieve()` (line 116)
- `storage()` (line 123)
- `connect_storage()` (line 131)
- `agent_key()` (line 158)

### app/account_api.py

- `token_hash()` (line 16)
- `email()` (line 20)
- `app_url()` (line 27)
- `owner()` (line 37)
- `throttle()` (line 44)
- `contact()` (line 78)
- `forgot()` (line 92)
- `reset()` (line 118)
- `team()` (line 139)
- `invite()` (line 148)
- `revoke_invite()` (line 187)
- `valid_invite()` (line 194)
- `preview_invitation()` (line 203)
- `accept_invite()` (line 211)

### app/commerce.py

- `require_billing()` (line 13)
- `return_url()` (line 20)
- `validate_checkout()` (line 30)
- `verify_captured_order()` (line 46)
- `confirmation()` (line 61)
- `history()` (line 109)

### app/auth.py

- `hash_password()` — Hash a password with scrypt and a per-user random salt. (line 48)
- `verify_password()` — Constant-time verification of a stored scrypt hash. (line 74)
- `login_allowed()` (line 107)
- `note_login_failure()` (line 115)
- `clear_login_failures()` (line 120)
- `presented_api_key()` — True when the caller attempted key auth, even if the key was invalid. (line 158)
- `identity_for_user()` (line 164)
- `resolve_identity()` — Return the caller's identity from an API key or a session cookie. (line 176)
- `require_identity()` (line 200)
- `require_session()` — API keys may ask questions; they may not mint more API keys. (line 213)
- `identity_payload()` (line 224)
- `cookie_secure()` — Use Secure cookies behind Render/Fly TLS termination as well as locally. (line 252)
- `set_session_cookie()` (line 262)
- `clear_session_cookie()` (line 274)
- `authenticate()` (line 283)

### app/brains.py

- `list_for()` (line 48)
- `require()` (line 61)
- `workspace_for()` (line 70)
- `create()` (line 88)

### app/billing.py

- `stripe_mode()` (line 50)
- `payment_provider()` — Which rail serves checkout. Razorpay is the primary rail; Stripe/local (line 54)
- `is_configured()` (line 60)
- `local_billing_enabled()` (line 68)
- `checkout_ready()` (line 72)
- `setup_details()` (line 80)
- `build_checkout()` — Create a Stripe Checkout Session for a paid plan, optionally with trial. (line 192)
- `build_portal()` — Create a Stripe Customer Portal session for managing a subscription. (line 286)
- `handle_webhook()` — Verify, de-duplicate and apply a Stripe webhook event. (line 494)

### app/razorpay.py

- `payment_page()` (line 41)
- `key_id()` (line 45)
- `key_secret()` (line 49)
- `webhook_secret()` (line 53)
- `currency()` (line 57)
- `is_configured()` (line 61)
- `plan_id_for()` — Razorpay Plan id for a Mapple plan (env-driven so test/live can differ). (line 65)
- `plan_for_razorpay_plan()` (line 71)
- `subscriptions_ready()` — True when monthly subscriptions can be sold end to end. (line 80)
- `subscription_total_count()` — Billing cycles in one mandate. 120 months = 10 years, effectively open-ended. (line 88)
- `plan_payment_links()` — Static Razorpay Payment Links for each plan, created via Razorpay CLI. (line 97)
- `setup_details()` (line 115)
- `inr_amount()` — Fixed whole-rupee amount for hosted pages and plan comparison. (line 183)
- `build_checkout()` — Create a Razorpay payment link for a paid plan, or redirect to the (line 241)
- `build_subscription()` — Create a monthly Razorpay Subscription and return its hosted auth URL. (line 334)
- `build_order()` — Create a Razorpay Order for embedded Checkout (the /pay page). (line 407)
- `get_order()` (line 531)
- `verify_payment_signature()` — HMAC check for Checkout's handler response. (line 540)
- `activate_order()` — Apply an order and its entitlement atomically; repeated callbacks cannot extend it. (line 549)
- `verify_callback_signature()` (line 574)
- `activate_link()` (line 581)
- `fetch_subscription()` (line 622)
- `activate_subscription()` — Move an account onto the subscribed plan after authorisation or a charge. (line 629)
- `sync_subscription()` — Apply a Razorpay subscription lifecycle event to local access state. (line 684)
- `cancel_subscription()` — Cancel the account's Razorpay subscription (default: at period end). (line 776)
- `verify_webhook_signature()` (line 858)
- `handle_webhook()` (line 866)

### app/knowledge.py

- `ingest()` (line 64)

### app/knowledge_store.py

- `new_id()` (line 26)
- `now_iso()` (line 30)
- `ensure_source()` (line 40)
- `upsert_document()` (line 74)
- `insert_chunk()` (line 114)
- `insert_claim()` (line 150)
- `insert_evidence_link()` (line 199)
- `create_approval()` (line 232)
- `upsert_decision()` (line 262)
- `create_job()` (line 309)
- `create_outbox_event()` (line 341)
- `list_outbox()` (line 373)
- `mark_outbox_processed()` (line 399)
- `mark_outbox_failed()` (line 411)

### app/pipeline.py

- `adopt_chunk()` — Split extracted text into compact, searchable chunks. (line 67)
- `embed_text()` — Produce a deterministic local embedding. (line 100)
- `extract_claims()` — Extract simple graph claims from a chunk. (line 142)
- `persist_document()` — Persist a document, its chunks/claims, and one outbox event per chunk. (line 179)
- `persist_records()` — Normalize provider records and persist each as a canonical document. (line 374)

### app/retrieval.py

- `hybrid_search()` — Combine lexical and vector similarity with source citations. (line 44)

### app/object_storage.py

- `local_mode()` (line 25)
- `status()` (line 39)
- `validate_config()` (line 52)
- `connect_storage()` (line 77)
- `save_bytes()` (line 111)
- `read_bytes()` — Read a canonical document URI only within its authenticated namespace. (line 146)

### app/vault.py

- `cipher()` (line 9)
- `seal()` (line 19)
- `unseal()` (line 23)

### app/graph_sync.py

- `process_pending()` — Process up to `limit` pending outbox events. (line 22)
- `rebuild_workspace_graph()` — Rebuild one workspace graph from PostgreSQL's canonical records. (line 41)
- `main()` (line 63)

### app/runtime.py

- `validate_environment()` (line 9)

### app/mailer.py

- `configured()` (line 8)
- `send()` (line 12)

## Coverage of your SaaS launch suggestions

Added 2026-12-02. This register maps both long suggestion lists you supplied to
Mapple's work. The earlier handbook covered the main priorities but did not
explicitly enumerate every tool alternative, metric, launch channel or all 29
release gates. This section closes that documentation gap.

**Status terms:** Implemented means code exists; Verified means the stated
local check passed; Pending means work or target-environment evidence is still
needed; Deferred means deliberately later; Optional means evaluate only if it
solves a demonstrated problem. These are not claims that every suggestion has
been implemented.

### 1. Product, website and application

| Your suggestion | Mapple coverage / action |
| --- | --- |
| Define a tight MVP and one clear problem | First-source workflow: choose brain → add source → retrieve a passage → open its original. Validate time-to-value with real beta users |
| Public website separate from actual app | Separate public routes from signed-in workspace/account/billing; same selected codebase and origin are acceptable |
| Clear value proposition, audience and benefits | Public pages exist; audit copy for Personal, Agent and Company use cases and verified promises |
| Features, benefits and how it works | Existing pages; content verification and end-to-end demonstration remain |
| Product preview, screenshots and Watch demo | Use real synthetic-data product screenshots/demo; the decorative ring is not a product demonstration |
| Clear Get started / Sign in CTAs | Real signup/login/workspace destinations implemented; verify conversion and mobile navigation |
| Pricing page | Server catalog integrated; validate provider prices, limits and recurring/one-time wording |
| Login and registration | Implemented and browser-verified locally |
| Dashboard and onboarding | Workspace/account implemented; guided first-source checklist remains pending |
| Mobile responsiveness | Main selected app/public routes checked for overflow; expand real-device interaction coverage |
| Loading, empty and error states | Implemented across new forms/workspace/payment flow; audit older template routes |
| Accessibility | Keep labels, keyboard focus, contrast, semantic headings and reduced motion; broader assistive-technology audit pending |
| Custom 404 | Existing custom route; include it in final navigation/indexing review |
| Branding and dark mode | Preserve user's black/red identity and original layout; another theme is optional |
| FAQ, contact and support | Pages exist; SMTP delivery must be configured and verified |
| Privacy and terms | Draft informational content exists; publish accurate separate policies and actual operator details |
| Blog / SEO content | Existing templates are not proof of an editorial program; verified educational content is later |
| Real testimonials | Only publish customer-approved, attributable statements; remove invented proof |
| Changelog | Planned; record actual released changes |

### 2. Analytics, events and conversion funnel

First-party analytics is implemented as of 2026-12-03, with explicit browser
consent, safe allowlists, server milestones and configurable retention. No
external analytics vendor or session replay is installed. The release section
below records the implemented definitions and remaining setup.

| Event from your list | Mapple definition / source |
| --- | --- |
| `landing_viewed` | Public landing view; avoid duplicate SPA route events |
| `cta_clicked` | CTA identifier and public route; no document text |
| `signup_started` | Intent to register; no email/password fields |
| `signup_completed` | Successful account creation, not form submission alone |
| `onboarding_completed` | Completion of a defined first-source onboarding sequence |
| `first_action_completed` | First successful retrieval from the user's uploaded source |
| `feature_used` | Coarse feature identifier and brain kind; exclude private content |
| `pricing_viewed` | Pricing visit with no sensitive query-string data |
| `checkout_started` | Server-created checkout/order; not merely clicking pricing |
| `payment_succeeded` | Server-confirmed fulfillment; deduplicate provider event/payment |
| `subscription_cancelled` | Confirmed recurring cancellation; distinguish request and effective end |
| `feedback_submitted` | Actual accepted/delivered feedback; never a fake success toast |

Additional standalone `brain_created` / `source_uploaded` events remain future
options; uploads currently use `feature_used` with feature `upload`.
Alternative names from your second list map as follows: `signed_up` →
`signup_completed`, `activated` / `used_core_feature` →
`first_action_completed` / `feature_used`, `upgraded` →
server-confirmed paid entitlement, and `churned` → effective loss of a recurring
customer. Do not emit duplicate event families for the same action.

Funnel: visitor → CTA → signup → first source → first useful retrieval → paid.
Track cohorts and retention, not only total events. Your 1,000 visitors / 20
paid example is illustrative and is not Mapple customer data.

### 3. Founder/admin dashboard

The private dashboard uses user-ID grants, browser verification with TOTP and
audited account controls. Future scope includes financial, ingestion and
feature controls:

- User/account management, subscription state and an audited suspension workflow.
- Active accounts, successful activation and core-feature usage.
- API/query usage, ingestion failures and quota/feature controls.
- Actual infrastructure cost inputs and spending alerts.
- Private error summaries, support feedback and audit logs.
- Confirmed recurring revenue, churn and payment reconciliation.

Avoid raw credentials, unrestricted customer-document access and fabricated
business numbers. Advanced charting can wait until actual data justifies it.

### 4. Infrastructure and tool choices

The tools below were options in your supplied advice. Listing them records
coverage, not a new procurement decision or verification of current pricing,
free quotas, commercial terms or availability.

| Category | Supplied options | Mapple decision / action |
| --- | --- | --- |
| Framework | React/Next.js, SvelteKit, Remix, Tailwind, shadcn/ui | Keep React/TanStack + TypeScript + Tailwind and existing components |
| Backend | Node.js / Workers | Keep FastAPI; avoid a rewrite solely to match generic advice |
| Database | Supabase, PostgreSQL, Neon, PlanetScale | Neon PostgreSQL/pgvector for hosted data, SQLite on device, FalkorDB for graph projection |
| Authentication | Supabase Auth, Better Auth, Clerk, Auth.js | Existing auth is implemented; assess managed identity/SSO on requirements rather than replacing it blindly |
| Frontend/backend hosting | Cloudflare Pages/Workers, Render, Vercel | Container/Caddy deployment prepared; review selected provider reliability and commercial terms before purchase |
| Domain / DNS / SSL | Cloudflare Registrar, Porkbun, Cloudflare | Domain ownership, DNS and real HTTPS issuance remain target-environment work |
| Original files | Cloudflare R2; Mapple also supports Backblaze B2 | Scoped user-owned bucket integration; no guaranteed free provider account creation |
| Transactional email | Resend, Loops, Postmark | Operator SMTP interface implemented; choose compatible delivery provider and verify sender domain |
| CI/CD | GitHub Actions | Workflow exists; remote release run, secrets and release process still need verification |
| Payments | Razorpay or Stripe | Both supported; choose one launch rail and exercise its full sandbox lifecycle |
| Bot protection | Cloudflare Turnstile | Pending evaluation alongside shared rate limiting; protect sensitive endpoints |
| Product analytics | PostHog, Mixpanel, Amplitude | Start with one if required; no overlapping installations by default |
| Marketing analytics | Google Analytics, Plausible, Fathom | Optional if chosen product analytics already answers acquisition questions |
| Replay / heatmaps | PostHog replay, Microsoft Clarity | Optional; sensitive-screen exclusion and masking before enabling |
| Error / performance | Sentry; Vercel Analytics / Speed Insights | Private frontend/backend error monitoring pending; hosting-specific tools only if applicable |
| Uptime / synthetic checks | UptimeRobot, Better Stack, Checkly | Pick one external monitor and test alert delivery |
| Search visibility | Google Search Console, Bing Webmaster Tools | Verify real domain and indexable public sitemap |
| Performance review | PageSpeed Insights | Measure actual deployed public pages; track meaningful regressions |
| Business analytics | Gateway dashboard, Baremetrics, ChartMogul, Sheets/Notion | Begin with actual provider/SQL data; paid aggregation tools optional later |
| Feedback / support | Canny, Featurebase, Intercom, Crisp, Plain, email | Verified support email first; durable feedback collection pending |
| Browser testing | Playwright | Local selected-app/visual scripts pass; broaden CI/staging coverage as needed |

Before selecting a free tier, check commercial-use eligibility, sleeping/paused
services, expiry, backups, limits and upgrade costs in current official terms.
Do not copy unverified free-tier numbers or legal-policy dates from the pasted
advice into customer promises.

### 5. SEO and discoverability

- [ ] Verify page titles and descriptions for public indexable pages.
- [ ] Generate/verify production `sitemap.xml` and `robots.txt`.
- [ ] Add correct production canonical URLs.
- [ ] Verify Open Graph/Twitter previews and favicon.
- [ ] Add accurate structured data without invented ratings or reviews.
- [ ] Verify Search Console and optionally Bing Webmaster Tools.
- [ ] Check PageSpeed/mobile performance on the actual deployed domain.
- [ ] Exclude private application, billing and reset/invitation token pages from indexing.

### 6. Complete billing lifecycle

Implemented foundations: signed server verification, account-bound purchases,
payment result pages, history and supported cancellation/portal flows. Pending
staging proof and policy decisions include successful/failed payment, renewal,
cancellation, upgrades, downgrades, invoice/receipt access, refunds, trial
expiration, usage limits and subscription expiration. Trial periods must match
actual provider configuration. Never grant access from frontend claims alone.

### 7. Security and reliability

Keep HTTPS, server-side auth/authorization, cross-user isolation, input
validation, secure webhooks, secrets outside Git, audit trails and backups.
Complete shared rate limits, bot protection, dependency/secret scanning,
operator MFA, account deletion/export and restore testing. Add per-account
AI quotas and spending limits, bounded requests/concurrency, model timeouts and
an emergency inference kill switch. Existing monthly question quotas do not
alone enforce a money-denominated spend cap.

### 8. Email lifecycle

| Trigger | Current / next action |
| --- | --- |
| Registration → welcome | Planned |
| Email verification | Planned; do not label users verified yet |
| Forgot password → reset | Implemented; real SMTP delivery pending |
| Invitation | Implemented, with explicit copy-link fallback and truthful delivery state |
| Purchase → receipt | Verify provider behavior; do not assume Mapple sends it |
| Trial ending → reminder | Planned |
| Payment failure → payment-method update | Planned dunning/provider lifecycle integration |
| Cancellation → confirmation / optional feedback | Planned delivery and consent-aware follow-up |

Verify SPF, DKIM and DMARC. Establish working support/hello/billing addresses
on the actual domain if desired; do not publish nonfunctional placeholders.

### 9. Legal and business review

Prepare accurate privacy, terms, refund/cancellation, contact, cookie choices
where applicable, retention and deletion procedures. Review customer-data and
model/monitoring vendor processing. Get jurisdiction-specific professional
review of applicable privacy obligations (including DPDP/GDPR/CCPA where
relevant), business registration, GST/tax, invoicing and international payments.
This handbook does not certify compliance or confirm the pasted regulatory dates.

### 10. Metrics and calculator definitions

| Metric | Definition / caution |
| --- | --- |
| MRR | Normalized monthly recurring subscription revenue; exclude one-time orders |
| ARR | 12 × MRR; not a guarantee of future collections |
| CAC | Attributable acquisition spend divided by acquired customers for the period/cohort |
| LTV | Cohort-based lifetime contribution estimate; early data is highly uncertain |
| DAU / MAU | Distinct daily/monthly active users using an agreed meaningful action |
| Activation rate | New accounts reaching first useful retrieval divided by eligible new accounts |
| Churn | Customers or recurring revenue lost divided by starting base; label which |
| Conversion | Paid customers divided by visitors or signups; explicitly name denominator/window |
| Gross margin | Revenue less direct service cost, divided by revenue; define included costs |
| Cost per user | Allocated operating/service cost divided by the relevant active user base |

CAC, LTV, DAU/MAU and revenue charts need actual events and cost inputs, not
sample dashboard values. Monitor activation, retention, conversion and direct
cost first.

A simple planning calculator can use: monthly revenue = subscription price ×
paying customers; monthly cost = fixed expenses + per-customer cost × customers
+ actual gateway/other costs; surplus = revenue − cost. Include taxes, refunds,
currency conversion and one-time costs separately as applicable. Your supplied
calculator values are illustrative; no actual Mapple profit has been measured.

### 11. Launch and distribution

Candidate channels from your list: Product Hunt, Indie Hackers, Hacker News
(Show HN), relevant Reddit communities, LinkedIn, Peerlist, BetaList and X.
Choose based on audience and current community rules. Draft accurate posts,
prepare real product demonstration assets, and personally learn from the first
10–20 potential customers. Do not automatically post or message anyone.

Sequence: core loop with 3–5 friendly testers → analytics/errors/payment sandbox
→ private beta → fix highest-impact friction → public launch → weekly cohort
and customer feedback review. Real testimonials follow real customers.

### 12. Your 29 launch gates

These unchecked boxes are **target production release gates**, not a claim
that corresponding code is absent. Mark a gate only with current deployment
evidence. Local implementation/test results remain in the feature and QA registers.

**Frontend — 6**

- [ ] Custom domain and HTTPS verified.
- [ ] Professional landing page content approved.
- [ ] Mobile responsiveness and interaction review completed.
- [ ] Pricing and real product demo verified.
- [ ] Registration and onboarding verified on target environment.
- [ ] SEO and social-sharing metadata verified.

**Analytics and monitoring — 5**

- [ ] PostHog or chosen equivalent integrated with privacy settings.
- [ ] Conversion events and deduplication tested.
- [ ] Google Search Console verified.
- [ ] Frontend/backend error tracking enabled and tested.
- [ ] Uptime alerts configured and delivered.

**Backend and security — 7**

- [ ] Production database configured.
- [ ] Backups and restoration tested.
- [ ] Authentication and authorization tested on release environment.
- [ ] Cross-user data isolation tested on release environment.
- [ ] Rate limits and spending limits exercised.
- [ ] Production secrets secured and rotation ownership recorded.
- [ ] Deployment rollback tested.

**Business and payments — 6**

- [ ] Payment gateway verified.
- [ ] Subscriptions and refunds tested.
- [ ] Privacy policy and terms published with accurate operator details.
- [ ] Transactional emails configured and delivered.
- [ ] Minimal founder dashboard ready with server authorization.
- [ ] Customer support channel ready.

**Launch — 5**

- [ ] Release end-to-end testing completed.
- [ ] First beta customers onboarded.
- [ ] Feedback collected and critical bugs fixed.
- [ ] Accurate product launch posts prepared.
- [ ] Production launch executed and monitored.

### 13. Scope decisions

The suggestion list is now recorded across all major categories. It is a
backlog, not a promise to install every alternative service. Keep the existing
Mapple stack; prioritize working auth, source value, safe billing and recovery.
Use existing services where they reduce operational effort, and defer elaborate
admin charts, multiple analytics systems and broad marketing expansion until
real users justify them.

## Catalog defaults and operating costs

Snapshot from `app/plans.py`, 2026-12-02. These are code defaults, not a claim
that checkout is live or that every marketing feature in the catalog is fulfilled.

| Plan | Default monthly USD | Questions / month | Seats | Account-wide keys |
| --- | --- | --- | --- | --- |
| Free | 0 | 50 | 1 | No |
| Starter | 15 | 1,000 | 3 | No |
| Professional | 49 | 5,000 | 10 | Yes |
| Enterprise | Custom | Custom/unbounded code setting | Custom/unbounded code setting | Yes |

All plans include one Personal, Agent and Company brain, and the included Agent
brain can have its own scoped key. Graph-count settings in the catalog are not
an implementation of unlimited new brain creation. Yearly amounts exist in
the model but the selected checkout does not offer a verified yearly product.
Razorpay INR prices and provider Plan IDs are separate deployment configuration.

Audit catalog promises such as staleness alerts, Slack support, analytics,
priority inference, dedicated instances, SSO and SLA-backed uptime before using
them in paid marketing. A plan flag or list item is not proof of a working
feature. The current paid-launch backlog explicitly includes this review.

| Cost centre | Budget responsibility |
| --- | --- |
| Application compute / worker | Mapple operator, even with user-owned storage |
| PostgreSQL / FalkorDB / backups | Mapple operator or agreed customer deployment |
| Original files and bucket operations | User/company provider account; allowances may be exceeded |
| Model inference | Operator/provider credentials currently configured; add spend controls |
| Transactional email / monitoring / domain | Operator budget and provider settings |
| Payments / taxes / refunds | Actual gateway contract and applicable business obligations |
| Desktop release distribution | Signing, notarization, platform testing and update hosting |

Record actual invoices and usage before calculating gross margin or cost per
customer. No current monthly operating cost or free-tier guarantee is asserted.

## Handoff and next release

The next useful milestone is a small private beta: create account → choose brain
→ connect storage when hosted → upload source → retrieve passage → open original.
Use the launch backlog's acceptance criteria before expanding features.

Before paid launch, complete staging provider lifecycle checks, email delivery,
real bucket verification, restoration/rollback drills, account lifecycle/privacy
work and operational spending/abuse safeguards. Do not interpret local passes as
proof of public deployment reliability.

**Notion:** the available connector still requires installation/sign-in by the
account owner. No Notion page was created and no automatic sync is running.
Once connected, publish a private “Mapple — Product & Operations” hub with the
handbook pages, Tasks and Incidents structure. Keep this file as a portable
handoff; update the versioned section files alongside code changes.

**Repository:** the current frontend and integrated API were committed and
pushed, and the frontend replacement was verified live on 2026-12-03. See
[the cleanup/release record](repository-cleanup.md) for recovery and deployment
details. This is not a claim of completed paid-launch gates or signed installers.

**Source files:** `docs/handbook/`, `docs/production.md`,
`docs/database-architecture.md`, `desktop/README.md`.

## Analytics and founder release

Added on 2026-12-03 without changing the existing public layout or brand.
`/founder` uses a quiet operations layout with five sections: Overview,
Accounts, Feedback, Costs and Activity. The account page links it only for
server-allowlisted founders. Knowing the URL or owning a workspace grants no
platform access. Unauthorized calls cannot read cross-account data.

**Included functions/features:** real total users/accounts, selected-period
active users, confirmed paying accounts, daily usage, feature counts, signup
cohort milestones, consented browser event counts, paginated customer search,
subscription/access status, audited suspension/restore, feedback open/resolved,
monthly manual expenses with currency totals, captured one-time orders, safe
HTTP 5xx route counters and founder audit records. No illustrative customer
data, MRR, ARR, profit, churn rates or currency conversion is presented as real.
Recurring invoice/refund accounting, spend alerts, deep error traces, external
uptime monitoring and broad feature switches remain future work.

**Privacy:** browser analytics waits for explicit acceptance, supports decline
and withdrawal at `/privacy#analytics`, removes its local visitor ID on opt-out,
respects DNT/GPC, and is disabled in desktop mode. No session replay,
autocapture, referrer URLs or third-party analytics SDK is installed. Client
events accept only event/visitor UUIDs, enumerated events/features and allowed
pathnames. Query strings, hashes, credentials, private text and arbitrary
properties are excluded. Business events are generated after successful server
operations; payment events follow provider confirmation rather than return URLs.

**Definitions:** activation is a brain search returning source passages.
Source onboarding completes after an activated user opens an original source,
or the existing server onboarding checklist reports complete.
Signup-cohort milestones independently measure accounts with an instrumented
signup in the reporting window; they are not an ordered anonymous funnel.
Browser IDs represent opted-in browsers, not verified people. Paying accounts
require a confirmed payment recorded since installation plus an active paid
plan. Captured cash covers one-time orders only. Historical data before this
instrumentation is not invented or backfilled. Reports use UTC boundaries.

**Storage:** new portable SQL tables hold product events, durable deduplication
milestones, confirmed-payment facts, founder MFA/restricted sessions/audit,
account suspension flags, feedback, expenses and safe error counters. Existing
accounts/payments/data identifiers are preserved. Event/error retention defaults
to 90 days (configurable 7–365) and runs on subsequent event writes; founder
audit, expenses, feedback and ordinary business records are separate lifecycles.
No external cleanup scheduler or additional database service was provisioned.

**Founder setup:** sign into your real account and visit `/founder` to read your
user ID. A trusted deployment operator runs `scripts/founder_setup.py` with
that ID and an output path outside the repository. It writes a new private
0600 enrollment file containing an independent random authenticator secret,
enrollment URI and environment values; it does not grant access or change
deployment settings. Privately enroll the authenticator and configure
`HELIO_FOUNDER_USER_IDS` (approved existing user IDs) and
`HELIO_FOUNDER_TOTP_SECRETS` (JSON user-ID-to-Base32-secret map) in deployment
secret storage. Merge existing founders rather than replacing their values.
Never commit or share the enrollment file/URI/secrets. No founder identity or
MFA secret is embedded in this handbook or the source.

Six-digit TOTP uses 30-second periods and one adjacent time step. Codes cannot
be reused. Five failed codes lock verification for 15 minutes. A verified
browser is remembered for up to 90 days. Founder access still requires a valid
password session with a grant bound to the browser that authorized it. A new
browser, three failed password attempts within 15 minutes, a password reset,
authenticator rotation, or using **Forget this browser** requires verification.
See the [founder runbook](handbook/analytics-founder.md) for operator recovery.
Suspension signs out account members and denies existing API keys while
suspended; restore re-enables unrevoked keys but does not recreate sessions.
Billing is unaffected. Founder accounts cannot be suspended through this page.

**New backend function index:**

- `app.analytics`: `enabled`, `retention_days`, `visitor`, `record`, `action`,
  `original_opened`, `payment`, `billing_audit`, `error`, `config`, `capture`, `feedback`.
- `app.founder`: `granted`, `require_founder`, `digest`, `secret_for`, `totp`,
  `audit`, `access`, `unlock`, `lock`, `overview`, `accounts`, `suspend`,
  `expense`, `delete_expense`, `feedback_state`.
- `scripts.founder_setup.main`: private, explicit operator enrollment generation.
- New frontend route: `/founder`; analytics preferences live on the existing
  `/privacy` route and feedback lives on `/account`.
- New HTTP routes are included in the complete route inventory above. Full
  request/response schemas are available in `/openapi.json`.

**Verification:** 1,155 backend tests pass, including 23 founder/analytics cases.
Disposable PostgreSQL/pgvector validates additive migrations, founder MFA,
aggregate/search/expense queries, account isolation and graph projection. Tests
cover the RFC TOTP vector, reuse/lockouts/expiry, API-key denial, event spoofing,
consent/privacy headers, rate/payload limits, activation deduplication, feedback,
costs and suspension. No real payment or email is sent by these checks.
Desktop/mobile browser checks also pass for consent and opt-out, safe payloads,
owner denial, founder MFA/locking, suspension/restore, feedback, costs, all five
dashboard sections and the existing account/brain/key/payment-state flow.

The dedicated [analytics/founder runbook](handbook/analytics-founder.md) records
setup, APIs, privacy and remaining limits. Accounts and founder analytics now
persist in Neon PostgreSQL.

### Feedback refinement and terminal setup

The feedback form now has an opaque background over the brain, a two-column
desktop layout, stacked mobile layout, accessible Idea/Problem/Other radio
choices, a character counter, clear focus states and a compact submit action.
Failed submission keeps the draft; successful persistence resets it. Desktop,
mobile and keyboard browser checks pass, including a simulated delivery failure
followed by a real local save. Frontend build/type checks pass.

`scripts/founder_render.py` previews service-level founder settings by default;
`--apply` saves and verifies only the two founder keys, merging existing entries
and refusing accidental authenticator rotation. It uses the active Render CLI
workspace and credential without printing secrets. It does not deploy. Three
isolated API-stub tests pass; the real read-only preview also passes. This helper
is not for founder keys managed by environment groups. Full terminal commands
and authenticator enrollment steps are in the runbook above.

The Dec 4 release deployed this feedback form alongside the switch from
ephemeral SQLite to Neon PostgreSQL. The operator approved starting with a
fresh database. The founder account kept its enrolled user ID and uses the
existing authenticator enrollment. The database is on Neon's Free plan in US
East, while the app runs in Singapore. The live checks took about 19 seconds
for password sign-in and 16 seconds to unlock founder access. Address the
latency and verify database restoration before onboarding paying teams.
