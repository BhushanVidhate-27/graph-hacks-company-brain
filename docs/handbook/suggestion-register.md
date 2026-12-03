# Coverage of your SaaS launch suggestions

Added 2026-12-02. This register maps both long suggestion lists you supplied to
Mapple's work. The earlier handbook covered the main priorities but did not
explicitly enumerate every tool alternative, metric, launch channel or all 29
release gates. This section closes that documentation gap.

**Status terms:** Implemented means code exists; Verified means the stated
local check passed; Pending means work or target-environment evidence is still
needed; Deferred means deliberately later; Optional means evaluate only if it
solves a demonstrated problem. These are not claims that every suggestion has
been implemented.

## 1. Product, website and application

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

## 2. Analytics, events and conversion funnel

First-party analytics is implemented as of 2026-12-03, with explicit browser
consent, safe event allowlists, server milestones and configurable retention.
No external analytics vendor or session replay is installed. See
[analytics and founder operations](analytics-founder.md) for definitions and limits.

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

## 3. Founder/admin dashboard

The private dashboard is implemented with explicit user-ID grants, mandatory
TOTP and audited account controls. Real operator enrollment remains necessary.
The full original suggestion list remains below; recurring financial metrics,
spending alerts, failed-ingestion detail and broad feature controls remain future work:

- User/account management, subscription state and an audited suspension workflow.
- Active accounts, successful activation and core-feature usage.
- API/query usage, ingestion failures and quota/feature controls.
- Actual infrastructure cost inputs and spending alerts.
- Private error summaries, support feedback and audit logs.
- Confirmed recurring revenue, churn and payment reconciliation.

Avoid raw credentials, unrestricted customer-document access and fabricated
business numbers. Advanced charting can wait until actual data justifies it.

## 4. Infrastructure and tool choices

The tools below were options in your supplied advice. Listing them records
coverage, not a new procurement decision or verification of current pricing,
free quotas, commercial terms or availability.

| Category | Supplied options | Mapple decision / action |
| --- | --- | --- |
| Framework | React/Next.js, SvelteKit, Remix, Tailwind, shadcn/ui | Keep React/TanStack + TypeScript + Tailwind and existing components |
| Backend | Node.js / Workers | Keep FastAPI; avoid a rewrite solely to match generic advice |
| Database | Supabase, PostgreSQL, Neon, PlanetScale | PostgreSQL/pgvector hosted, SQLite device, FalkorDB projection; select actual hosting separately |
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

## 5. SEO and discoverability

- [ ] Verify page titles and descriptions for public indexable pages.
- [ ] Generate/verify production `sitemap.xml` and `robots.txt`.
- [ ] Add correct production canonical URLs.
- [ ] Verify Open Graph/Twitter previews and favicon.
- [ ] Add accurate structured data without invented ratings or reviews.
- [ ] Verify Search Console and optionally Bing Webmaster Tools.
- [ ] Check PageSpeed/mobile performance on the actual deployed domain.
- [ ] Exclude private application, billing and reset/invitation token pages from indexing.

## 6. Complete billing lifecycle

Implemented foundations: signed server verification, account-bound purchases,
payment result pages, history and supported cancellation/portal flows. Pending
staging proof and policy decisions include successful/failed payment, renewal,
cancellation, upgrades, downgrades, invoice/receipt access, refunds, trial
expiration, usage limits and subscription expiration. Trial periods must match
actual provider configuration. Never grant access from frontend claims alone.

## 7. Security and reliability

Keep HTTPS, server-side auth/authorization, cross-user isolation, input
validation, secure webhooks, secrets outside Git, audit trails and backups.
Complete shared rate limits, bot protection, dependency/secret scanning,
operator MFA, account deletion/export and restore testing. Add per-account
AI quotas and spending limits, bounded requests/concurrency, model timeouts and
an emergency inference kill switch. Existing monthly question quotas do not
alone enforce a money-denominated spend cap.

## 8. Email lifecycle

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

## 9. Legal and business review

Prepare accurate privacy, terms, refund/cancellation, contact, cookie choices
where applicable, retention and deletion procedures. Review customer-data and
model/monitoring vendor processing. Get jurisdiction-specific professional
review of applicable privacy obligations (including DPDP/GDPR/CCPA where
relevant), business registration, GST/tax, invoicing and international payments.
This handbook does not certify compliance or confirm the pasted regulatory dates.

## 10. Metrics and calculator definitions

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

## 11. Launch and distribution

Candidate channels from your list: Product Hunt, Indie Hackers, Hacker News
(Show HN), relevant Reddit communities, LinkedIn, Peerlist, BetaList and X.
Choose based on audience and current community rules. Draft accurate posts,
prepare real product demonstration assets, and personally learn from the first
10–20 potential customers. Do not automatically post or message anyone.

Sequence: core loop with 3–5 friendly testers → analytics/errors/payment sandbox
→ private beta → fix highest-impact friction → public launch → weekly cohort
and customer feedback review. Real testimonials follow real customers.

## 12. Your 29 launch gates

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

## 13. Scope decisions

The suggestion list is now recorded across all major categories. It is a
backlog, not a promise to install every alternative service. Keep the existing
Mapple stack; prioritize working auth, source value, safe billing and recovery.
Use existing services where they reduce operational effort, and defer elaborate
admin charts, multiple analytics systems and broad marketing expansion until
real users justify them.
