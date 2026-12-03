# Architecture and decisions

## Component map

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

## Main data flow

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

## Decisions to preserve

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

## Boundaries and scale

The built-in password limiter is per process. Multiple replicas need a shared
edge/service limit. SQL schema initialization currently performs idempotent DDL;
separating migration and restricted API roles needs deployment support, not
just a new username. Table owners can bypass ordinary PostgreSQL RLS, so explicit
tenant filters remain essential.

Budget for database/worker/compute/backups even with user-owned originals.
Measure query and ingestion cost before autoscaling. Avoid storing complete
private content in application logs or monitoring payloads.
