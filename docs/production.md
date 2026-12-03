# Mapple backend and storage

Mapple now has three independently authorized brain workspaces. PostgreSQL is
the production source of truth; FalkorDB is a rebuildable graph projection.
There was no existing database to migrate or connect in this project.

The selected frontend is `helio-front/`. Docker and desktop packaging use its
`.output/public` SPA build. The retired `/frontend` and `/me` folders were
removed after live replacement verification on 2026-12-03. Run
`npm ci` and `npm run build` in `helio-front/`. For Vite-only development the
API proxy defaults to `http://127.0.0.1:8081`; override `HELIO_DEV_API_TARGET`
when necessary. The [operating handbook](handbook/README.md) records features,
launch priorities, billing, security and maintenance.

## Data ownership

| Brain | Access | Original files | Searchable data |
| --- | --- | --- | --- |
| Personal | Creating user’s session only | Device in desktop mode; connected bucket in hosted mode | SQLite on the device, or hosted PostgreSQL |
| Agent | Account members or a key restricted to that brain | User-owned Backblaze B2 or Cloudflare R2 bucket | Hosted PostgreSQL |
| Company | Account members, with writes restricted by role | Company-owned B2/R2 bucket | Hosted PostgreSQL |

One brain of each kind is available on every plan. Creating an existing kind
opens it again. Personal text is never copied into account-wide proposals or
facts. Existing company brains retain the account’s original default workspace;
legacy personal and agent labels receive new, separate workspaces.

User-owned object storage does **not** replace a database. Accounts, sessions,
searchable text, embeddings, ingestion jobs and graph projections still need
compute, database capacity and backups. This implementation does not promise
zero operating costs or create provider accounts without the user’s consent.
Users create their own provider account/private bucket and connect a scoped
application key, not their provider login password.

## Local development with all services

```sh
docker compose up --build
```

Open `http://localhost:8080`. This starts PostgreSQL with pgvector, FalkorDB,
an initial migration, the API/frontend, and the graph worker. Databases are on
the internal Docker network; only the app binds to the host’s loopback address.
The development database password must never be reused in production. No sample
company data is automatically inserted into customer workspaces.

To enable user-owned bucket connections, generate a credential master key and
place it in the root `.env` as `HELIO_CREDENTIAL_KEYS` before starting Compose:

```sh
python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
```

The development stack stores originals on its `helio-objects` volume until a
bucket is connected. This is server disk, not the visitor’s device. In
production server-disk fallback is disabled. A failed cloud upload returns an
error and does not create searchable records or proposals.

## Production deployment

1. Provide a Linux host with Docker Compose, a domain pointing to it, and ports
   80/443 reachable. Database ports must remain private.
2. Copy `deploy/.env.example` to `deploy/.env`. Supply `HELIO_DOMAIN`, two strong
   URL-safe database passwords, and a persistent Fernet master key. Set
   `FALKORDB_IMAGE` to a tested release tag or digest. Do not commit this file.
3. Optionally set `DATABASE_URL` to an external PostgreSQL provider with
   pgvector enabled. URL-encode credentials and use TLS as required by that
   provider. Otherwise the bundled PostgreSQL instance is used. An object
   bucket URL or a non-PostgreSQL URL is rejected, rather than silently creating
   a SQLite database.
4. Validate, build, and start:

```sh
docker compose --env-file deploy/.env -f deploy/docker-compose.yml config --quiet
docker compose --env-file deploy/.env -f deploy/docker-compose.yml up --build -d
docker compose --env-file deploy/.env -f deploy/docker-compose.yml ps
```

Caddy obtains HTTPS certificates and streams SSE without buffering. The API
runs as an unprivileged user with a read-only container filesystem. A migration
service must finish before the API and worker start. There is no idle pinger,
demo seed, or database port published to the internet.

`/health` checks graph connectivity outside desktop mode; `/ready` additionally
checks the canonical SQL database. Production startup rejects mock mode,
SQLite, insecure cookies, anonymous questions, local billing, missing credential
keys and a missing HTTPS app URL. These checks are configuration gates, not an
independent security certification.

API requests use HttpOnly session cookies or hashed API keys. CORS uses explicit
origins; unsafe browser requests from other origins are rejected. Set an
upstream request/body/rate limit appropriate to the deployment. The built-in
password throttler remains per-process; use a shared edge limiter before
running multiple replicas. Take backups before applying schema changes.

For defence in depth, separate the PostgreSQL migration role/table owner from
the API role, with API `SELECT/INSERT/UPDATE/DELETE` grants and no `BYPASSRLS`.
PostgreSQL owners and superusers bypass ordinary RLS; the bundled convenience
stack therefore also relies on explicit tenant/workspace SQL predicates. The
graph worker needs to enumerate the outbox across tenants: give it a separate,
restricted worker role rather than the public API’s credentials in that setup.
The current application applies idempotent schema DDL on first connection, so
an API role without DDL permission also needs migrations run separately and
schema initialization adapted before that role separation is deployed.

## User-owned B2 / R2 storage

In **Workspace**, create/open a brain, choose **Connect your
storage**, and supply:

- Provider, private bucket name and its S3 endpoint.
- B2 region, such as `us-west-004`, or R2 region `auto`.
- Application key ID and secret with read/write/delete permissions limited to
  that bucket. Avoid account-wide/master credentials.

The server verifies a small write/read/delete round trip under the brain’s
namespace before saving the connection. Only known B2/R2 HTTPS endpoint shapes
are accepted, preventing arbitrary endpoint requests. Credentials are encrypted
with authenticated Fernet encryption before database persistence and are never
returned through the API. API responses containing account data use `no-store`.
New or updated source-integration configurations are also encrypted whenever
the credential key is configured (mandatory in production). Existing plaintext
integration configurations must be re-saved to encrypt them; back up the key
before doing so. Legacy process-wide repository endpoints are disabled in
production; integrations must use account-specific connections.

Objects use `account/workspace/sha256/filename` paths. Uploads retain full
original bytes; downloads authorize both the brain and document. Content-addressed
paths prevent accidental overwrite by an unrelated file. Provider bucket
versioning/lifecycle rules still affect billed storage. Existing originals stay
in their original locations when connecting a bucket to a previously local
workspace; they are not silently migrated. Once a cloud connection exists, its
destination is fixed; credential rotation for that destination is supported.
Moving buckets requires an explicit data migration.

Provider allowances checked on 2026-12-01:

- [Backblaze B2 pricing](https://www.backblaze.com/cloud-storage/pricing?trk=public_post_comment-text)
  advertises the first 10 GB free. Its current pay-as-you-go rate starts at
  $6.95/TB/month, with free egress up to three times stored data.
- [Cloudflare R2 pricing](https://developers.cloudflare.com/r2/pricing/)
  includes 10 GB-month of Standard storage, 1 million Class A and 10 million
  Class B requests per month, and free egress. The free allowance does not apply
  to Infrequent Access.

These allowances are per provider account and include other applications’ usage.
Provider billing, versions, downloads and future pricing changes are outside
Mapple’s control. Mapple does not meter the provider account or enforce a provider
spend cap. Users must check the provider’s current pricing and budget settings.

## Agent memory API

Create an agent brain, then create its key in **Your brains**. The key is shown
once. It can read/upload/query only that workspace, cannot access personal or
company brains, and cannot manage credentials, integrations, billing or keys.
Revoke it directly in the agent brain’s key list on every plan. Scoped keys are available for the
included agent brain; account-wide API keys keep their existing paid-plan gate.

```sh
curl -H "Authorization: Bearer $HELIO_AGENT_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"query":"release decision"}' \
  "https://brain.example.com/api/brains/BRAIN_ID/retrieve"
```

The API also exposes `POST /api/brains/{id}/upload` with `filename` and base64
`content_b64`, `GET /api/brains/{id}/documents`, and authenticated original
downloads at `/api/brains/{id}/documents/{document_id}/original`.
`POST /ask` accepts an optional `brain_id` and returns the existing SSE format.
The browser keeps its active brain selection per account. Invalid workspace IDs
are rejected and never fall back to the default company brain.

Without a configured Groq key, signed-in queries return cited source extracts.
No paid inference is performed. With `GROQ_API_KEY` configured, the existing
graph agent can synthesize answers within the selected workspace. Local signed
hash embeddings support lexical/similarity search; this is not a trained
semantic embedding model. Scanned PDFs require OCR before upload. Uploads are
limited to 20 MB and two million extracted characters.

## Backup and recovery

Back up PostgreSQL, original buckets, and the credential encryption key. A
database backup without the credential key cannot restore cloud access.
Run database backups outside the serving container, for example:

```sh
docker compose --env-file deploy/.env -f deploy/docker-compose.yml exec -T postgres \
  pg_dump -U helio -d helio -Fc > helio.pgcustom
```

Schedule encrypted off-host backups and regularly test `pg_restore` on a spare
database. A named Docker volume alone is not a backup. To restore FalkorDB,
restore canonical SQL data and replay its graph-sync outbox. Follow
`docs/database-architecture.md` for the existing outbox recovery boundaries.

`HELIO_CREDENTIAL_KEYS` accepts comma-separated Fernet keys: place a new key
first and retain old keys until existing ciphertext has been re-encrypted or
users have saved replacement credentials. Never discard the old key first.
No automatic credential re-encryption job is included.

## Account, billing and email

The selected UI includes real `/account`, `/workspace`, `/team-settings`,
`/forgot-password`, `/reset-password`, `/accept-invite`, `/pay`, `/billing`
and payment success/cancel pages. Recovery requires configured SMTP. Invite
links can be copied by the owner when delivery is unavailable. See
[billing and email](handbook/billing.md) for environment variables and the
provider sandbox checklist. Contact forms do not report success without delivery.

Checkout is disabled without required provider configuration. Return URLs alone
cannot activate a plan; provider capture/subscription state is checked on the
server. Local tests stub provider HTTP and SMTP; actual provider credentials,
delivery and transactions must be tested in staging.

## Verification and remaining launch work

Automated tests cover real SQLite persistence, brain/account boundaries,
personal privacy inside an account, scoped agent keys and revocation,
credential encryption, storage failure, document retrieval/download, invalid
endpoints, origin checks and local mode. Provider I/O is stubbed in tests.

Local verification completed: the full 1,118-test suite passed against SQLite
and an isolated live FalkorDB instance. Desktop and mobile Chrome flows passed
for signup/session, separate brains, uploads, downloads, source search, retrying
a failed document request, and creating/revoking a scoped agent key on Free.
The packaged Apple Silicon Mac development shell also ran its backend locally
and passed browser flow verification.

On 2026-12-02, real disposable PostgreSQL/pgvector verification passed for
migrations, upload, retrieval, isolation, scoped keys and graph projection.
It exposed and fixed a vector-size mismatch: new schemas now match the
384-dimensional hash pipeline. An existing 1536-dimensional schema needs a
reviewed re-index migration, not a blind cast or truncation.

The focused account/payment/brain suite passes 58 tests, including recovery,
invite acceptance and payment verification with provider I/O stubbed. TLS
issuance, real buckets, SMTP delivery, backup restoration, live payment lifecycle
and live model calls still require target-environment validation. SSO, platform
admin MFA, provider spend caps, malware/OCR scanning, account deletion/export and
a trained semantic embedding service remain future work. Existing integration
adapters retain their limitations; storage tests do not verify every connector.
Review the [launch backlog](handbook/roadmap.md) before a general paid launch.
