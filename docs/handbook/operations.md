# Operations runbook

## Deploy

Use [production.md](../production.md) for complete commands and configuration.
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

## Monitor

| Signal | Action |
| --- | --- |
| `/ready` fails | Check SQL and graph connectivity, process logs, disk and recent deployment |
| Uploads fail | Check bucket key scope/expiry, original storage availability, file limits and SQL errors |
| Retrieval empty | Confirm selected brain/account, successful extraction and chunk records before blaming model quality |
| Outbox backs up | Check worker health and last error; retry after fixing cause; preserve canonical SQL |
| Checkout pending | Inspect provider capture/subscription state and signed webhook processing; never manually trust redirect parameters |
| Recovery email fails | Check SMTP configuration and delivery logs without exposing reset links |
| Cost spikes | Restrict expensive endpoints/inference at provider/edge; revoke compromised keys; preserve evidence |

The Mapple readiness workflow uses `scripts/check_live_readiness.sh` to probe
the live Render `/ready` endpoint every ten minutes from 09:00 to 21:00 India
time. The request can wake an idle instance. Runs validate the readiness
response and log failures in GitHub Actions. For an immediate check, run
`bash scripts/check_live_readiness.sh` or dispatch the workflow manually.

The schedule leaves some of Render's shared monthly free hours for the other
services. Regular traffic also consumes those hours, and GitHub can delay
scheduled runs. Overnight idle starts, maintenance and quota suspensions can
still occur. Check the workspace's usage before widening the schedule. See
[Render's free service limits](https://render.com/docs/free#monthly-usage-limits)
and [GitHub's scheduling limits](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

Configure private frontend/backend error alerts separately.
Do not log authorization headers, session cookies, bucket keys, payment details,
private prompts or document content. The public readiness endpoint alone is not
an uptime history or SLA.

## Backup and restore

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

## Rollback and incident response

Keep a known-good immutable image and compatible schema. Reverting code does
not reverse data migrations. For a breaking migration, use the reviewed
restore/forward-fix plan and assess writes since the backup.

For an incident: record start time and impact, assign an owner, contain the
failure, preserve restricted evidence, restore service, verify a user workflow,
and record root cause/follow-ups. Notify users through an approved support
channel when appropriate; do not expose one customer's incident details to
another account. A security incident may require credential/session revocation
and professional/legal assessment based on actual impact.

## Credential rotation

Create scoped replacement provider keys, save and verify the new connection,
then revoke the old key. For `HELIO_CREDENTIAL_KEYS`, prepend the new Fernet key
and retain old keys while stored ciphertext still needs them. Automatic
re-encryption is not implemented. Never discard the only decryption key.
