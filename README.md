# Mapple

Personal knowledge, agent memory and company context in three separately authorized brains.

The maintained frontend is **`helio-front/`**. The root Dockerfile builds it
and serves it with FastAPI on one origin.

## Repository

```text
app/          API, auth, brains, ingestion, retrieval and billing
helio-front/  React / TanStack website and signed-in application
desktop/      Local macOS / Windows launcher and packaging
deploy/       Production Compose, HTTPS and isolated test services
docs/         Handbook, architecture, runbooks and historical notes
scripts/      Database, fixture, verification and terminal utilities
tests/        Backend regression tests
data/         Synthetic fixtures; runtime state stays untracked
mock/         Test/demo responses
prompts/      Agent system prompts
rea/          Tested API contract inspection tool
```

## Run

Use Python 3.12+ and Node.js 22+. Run `docker compose up --build` and open
`http://localhost:8080`. The stack includes PostgreSQL/pgvector, FalkorDB,
migrations, API/frontend and the graph worker. Customer accounts are not seeded
with demo company records.

For frontend development, run `npm ci` and `npm run dev` in `helio-front/`.
Set `HELIO_DEV_API_TARGET` to the running backend; its default is
`http://127.0.0.1:8081`.

## Documentation

- [Complete handbook](docs/MAPPLE-PROJECT-HANDBOOK.md): timeline, features, API/function index and launch checklist.
- [Mapple branding and compatibility](docs/brand-guidelines.md).
- [Analytics and founder workspace](docs/handbook/analytics-founder.md): `/founder`, consent, real metrics and operator MFA setup.
- [Handbook sections](docs/handbook/README.md): product, roadmap, security, billing and operations.
- [Production setup](docs/production.md) and [database architecture](docs/database-architecture.md).
- [Desktop builds](desktop/README.md), [terminal client](docs/terminal-client.md), and [API contract tool](docs/rea.md).
- [Repository cleanup and Render release](docs/repository-cleanup.md).
- Historical notes live in `docs/archive/`; current runbooks take precedence.

## Checks

Install `requirements-dev.txt`, then run `python -m pytest tests/ -q`.
Graph integration tests require an isolated seeded FalkorDB graph. Use
`deploy/docker-compose.test.yml` and `scripts/verify_postgres.py` for disposable
PostgreSQL/pgvector checks.

In `helio-front/`: `npm run build`, `npx tsc --noEmit`, `npm test`.
Browser verification scripts live in `helio-front/scripts/`.

Use [deploy/.env.example](deploy/.env.example) for production configuration.
Never commit environment files, database files, credentials or generated builds.
A live frontend does not establish production database durability, email delivery
or payment lifecycle readiness.
