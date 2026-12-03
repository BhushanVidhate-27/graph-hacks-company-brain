# Repository consolidation and Render release

Work started 2026-12-03. The maintained frontend is `helio-front/`.

## Deployment target

- Service: `srv-db9l2uom7kps73dq32q0` (`helio-brain`).
- Public URL: <https://helio-brain.onrender.com>.
- Source: this repository's `main` branch, root Dockerfile, Docker runtime.
- Previous live revision: `be20af11eaaeb185daeee74883a4d21a0a61a2f4`.
- Previous live deploy: `dep-dbpc5gm1egvs73bng0lg`.
- Verified replacement: revision `42642cd3c7e241f29d947fca5d183e29bbed6f32`,
  deploy `dep-dc8fg4vf3r2c73ep32r0` reached `live` on 2026-12-03.

The Render connector was signed into a different account. Access to the exact
requested service was verified through a refreshed Render CLI login. No other
Render service is a substitute deployment target.

## Recovery and removal order

A source recovery snapshot is outside the repository at
`../helio-cleanup-recovery-20261203-102228/`. It includes both retired frontends,
the selected frontend before consolidation, tracked changes and current backend
documentation/source. Dependencies and generated output are excluded from the
source snapshot and can be rebuilt. Keep credentials outside Git.

After verifying the replacement, removed `frontend/` and `me/`. Their 205
source/asset files were checksum-verified against recovery copies first.
The retired frontend dev process was stopped so it could not regenerate cache
files during removal. Backend code, fixtures, tests, desktop sources, runbooks
and the master handbook remain. Retired duplicate media, alternate visual
experiments, obsolete build/pinger scripts and stale desktop build artifacts.
Historical root planning notes now live in `docs/archive/`.
The local GitHub cache database was untracked without deleting its local data.

The optimized brain and ring assets are self-contained in `helio-front/public/media/`.
The optional asset-preparation script accepts an external original source path;
it no longer depends on `me/`. npm is the selected package manager.

## Verification

- Current frontend build, type checking and unit test pass locally.
- Linux container build and core browser flow pass locally.
- 1,132 backend tests and disposable PostgreSQL/pgvector verification pass locally.
- First GitHub CI run caught an omitted root Compose file; commit `42642cd`
  includes the same development configuration used by local checks.
- GitHub backend, frontend and Docker checks all pass for `42642cd`:
  [CI evidence](https://github.com/BhushanVidhate-27/graph-hacks-company-brain/actions/runs/47039631426).
  Subsequent cleanup commits must pass the same workflow.
- Live checks pass for home/product/pricing/auth/workspace/billing/pages routes,
  `/ready`, signed-out brain access denial, canonical media hashes, the approved
  hero and upward-opening vertical glow control, and mobile workspace width.

## Existing service limits

At inspection the Render service used `USE_MOCK=1`, default SQLite, no external
PostgreSQL URL, no credential master key and no SMTP configuration. The frontend
replacement preserves provider settings and does not claim to finish production
database durability, storage encryption setup, email delivery or paid-launch
validation. Follow the handbook's outstanding launch gates.
