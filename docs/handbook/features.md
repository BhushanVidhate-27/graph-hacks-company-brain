# Feature register

Snapshot: 2026-12-03. “Implemented” means source exists; live provider validation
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
| Canonical database | SQLite for device; PostgreSQL/pgvector for hosted application | Real disposable PostgreSQL migration/upload/retrieval/isolation check passes |
| Knowledge graph | FalkorDB projection rebuilt through a transactional SQL outbox | Real isolated graph projection check passes |
| Pricing | Backend plan catalog and configured payment provider prices | Implemented; actual provider prices must agree with displayed prices |
| Checkout | Stripe hosted checkout or Razorpay checkout/subscription flow | Implemented; disabled without required configuration |
| Payment result pages | Pending, success and cancel states backed by server confirmation | Backend provider-stub tests pass; no live transaction performed |
| Billing | Current entitlement, payment history, Stripe portal, Razorpay cancellation | Implemented; sandbox lifecycle and invoice delivery verification remain |
| Refunds / plan changes | Provider capabilities need an explicit product policy and integration tests | Partial; no claim of complete automated refund/proration support |
| Support forms | SMTP delivery with honest failure states | Implemented; unavailable until SMTP is configured |
| Status | Current backend readiness response | Implemented; external uptime history and alerting not configured |
| Desktop | Local FastAPI + SQLite packaged with chosen web frontend; build workflow | Development sources/build exist; unsigned, no verified Windows release or auto-update |
| Analytics / errors | First-party consented browser events, server milestones/usage, cohorts and safe 5xx counters | Implemented; no replay or external vendor; retention and coverage limits documented |
| Founder admin | Private `/founder`, user-ID grants, TOTP MFA, real metrics, customer search, audited suspension/restore, feedback and manual costs | Implemented; real founder grant/enrollment and durable production DB configuration remain |
| SEO | Page metadata exists in routes | Partial; verify production canonical URLs, sitemap, robots and social previews |
| Legal / trust | Public informational pages exist | Draft content; separate final terms/refund/cookie policies and operator details need review |
| Connectors | Existing integration APIs and adapters | Partial; advertise only individually verified connectors |

The current catalog defines Free, Starter, Professional and Enterprise. Consult
`app/plans.py` and `/api/plans` for limits. Do not duplicate stale plan prices
inside marketing components or promise unlimited resources without safeguards.
