# QA, release history and maintenance

## Recorded evidence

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
| Public frontend release | Verified live on Render on 2026-12-03; mock/SQLite service configuration remains |
| Signed desktop installer | Not released; previous unsigned local artifacts archived outside the repo |
| GitHub CI, Dec 3 release | Backend, frontend and Linux Docker build pass for revision 42642cd; see the cleanup/release record |

Use actual logs/revision references for a release. Avoid copying a historical
pass onto an untested new change. The integration scripts use disposable/local
data; never point destructive test setup at a production database.

## Release checklist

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

## Maintenance cadence

| Frequency | Work |
| --- | --- |
| Each release | Tests, migration review, docs/feature status, smoke checks |
| Daily during beta | Support issues, errors, readiness, failed ingestion/payments |
| Weekly | Activation/drop-off feedback, cost/usage, outbox backlog, dependency alerts |
| Monthly | Restore drill, permission/key review, retention cleanup, roadmap decisions |
| After an incident | Postmortem with corrective tasks and regression evidence |

## Minimal founder dashboard specification

Implemented 2026-12-03: see [analytics and founder operations](analytics-founder.md).
The original specification below includes future financial/ingestion coverage;
do not treat every desired metric as implemented. The SQLite/isolated-graph
regression suite now has 1,155 passing tests, including 23 new analytics/founder
cases. Disposable PostgreSQL also verifies MFA, aggregates, search and costs.

Show real accounts/users, successful first-source activation, active accounts,
failed ingestion, query usage, confirmed subscriptions and support feedback.
Separate recurring MRR from one-time revenue. Expenses and gross margin require
actual cost inputs. Add audited suspension/feature controls only with explicit
server operator permissions and MFA. An account owner's page must not expose
other tenants. Avoid invented metrics or charts before data exists.

## Current change record

- Selected `/helio-front` for deployment and desktop asset packaging while
  preserving the requested layout, logo-red palette and minimal ring footer.
- Added real account/workspace/payment/recovery/team UI backed by the API.
- Added server-confirmed billing history/result handling and SMTP support paths.
- Fixed new PostgreSQL vector schema size to match the 384-dimensional pipeline.
- Tightened payment capture/order mapping and tested duplicate/underpaid events.
- Prepared this handbook and launch backlog for Notion publication.
- Added first-party consented analytics, server activation/payment milestones,
  private founder MFA dashboard, account suspension/restore, feedback and costs.

Notion sync is manual for now. After connection, store real page URLs in the
handbook index and update corresponding pages whenever a behavior changes.
No automatic documentation synchronization or scheduled maintenance is enabled.
