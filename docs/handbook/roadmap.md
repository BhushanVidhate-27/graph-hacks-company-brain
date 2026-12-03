# Launch backlog and future plan

Use this ordered backlog for Mapple. It replaces generic stack shopping with
product-specific acceptance criteria. Costs and provider free allowances are
not guaranteed; set explicit operating budgets.

## Before inviting beta users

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

## Before taking recurring payments

| ID | Add / change | Done when |
| --- | --- | --- |
| P01 | Choose one launch payment provider | Test keys, price/Plan IDs and webhook secret match the same environment; product prices and billing periods match checkout |
| P02 | Exercise the full billing lifecycle | Sandbox success, failure, delayed/duplicate webhook, renewal, cancellation, expiry, refund and permitted plan changes have recorded expected outcomes |
| P03 | Publish billing policies | Refund, cancellation, renewal, tax/invoice and support terms match actual provider/product behavior |
| P04 | Backups and restoration | Encrypted off-host SQL, originals and credential-key backup is restored into a spare environment and checked; recovery objectives agreed |
| P05 | Release and rollback rehearsal | Staging migration, deploy, smoke check and compatible rollback completed; destructive schema changes have a recovery path |
| P06 | Platform admin with MFA | Server-authorized operator role separate from workspace owner; real users/accounts, billing status, failures and audited actions; no unrestricted browser-only gate |
| P07 | Account lifecycle and privacy | Email verification, account deletion/export, retention and token/session revocation are implemented and documented across SQL, originals, graph and backups |
| P08 | Abuse and spending controls | Shared rate limiting, upload/storage quotas, inference timeouts, concurrency limits, per-account spend cap and operator AI kill switch are exercised |
| P09 | Domain and security review | HTTPS/cookies/CSP/cross-origin controls tested on target domain; dependency/secret scans and authorization regression suite pass |
| P10 | Production legal review | Actual operator/contact details, privacy, terms, refund and cookie treatment reviewed for the business and markets served; no unsupported compliance claims |

## Measure and improve after a usable beta

- Add one product analytics tool, such as PostHog, after deciding consent and
  retention. Keep session replay off on auth, billing and private knowledge
  screens initially. Do not add overlapping GA/Clarity/replay systems by default.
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

## Future product investment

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
