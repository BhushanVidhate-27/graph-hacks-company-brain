# Mapple rename handoff

Created 2026-12-03 before the mobile handoff, then resumed at the user's request.
This records the rename's scope and verification. Use Git history and Render's
deploy history for the current published revision; the pre-rename live revision
was `18ddb7d`.

Completed locally:

- Mapple branding across website text, page/social metadata and accessible names.
- Backend API title, support/recovery/invite email subjects, onboarding text and
  checkout display descriptions updated. No actual email/payment was sent.
- Desktop window and package outputs renamed Mapple; existing data directories,
  cookie/API key prefixes, environment names and macOS bundle ID preserved.
- npm package name is `mapple-web`; the sole frontend directory remains
  `helio-front/` for build compatibility.
- Current handbook is `docs/MAPPLE-PROJECT-HANDBOOK.md`; the old filename links
  to it. All 29 launch gates and document links remain intact.
- Branding and compatibility boundaries are in `docs/brand-guidelines.md`.

Verification completed: production frontend build, TypeScript check and existing
frontend unit test pass; 1,132 backend tests pass. Direct checks confirm legacy
desktop data lookup, configuration names, cookie and API key formats remain
unchanged. No database migration or stored-data rename was performed.
Browser checks also pass for the account/brain/key workflow and Mapple branding,
page titles and mobile widths across nine public routes. The hero and footer
were visually reviewed after animations/media loaded.

Release verification steps:

1. Run browser QA at desktop/mobile sizes, checking Mapple navigation/footer,
   titles, account flow and wordmark overflow. The name change adds one letter.
2. Review the diff and check consistency; keep real support addresses, provider
   Plan/price IDs and deployment URL unchanged unless separately configured.
3. Commit/push the rename, check GitHub CI, deploy the exact new commit to
   Render service `srv-db9l2uom7kps73dq32q0`, and verify it reaches live.
4. Verify the public site shows Mapple at the existing URL
   `https://helio-brain.onrender.com`. The service still uses mock mode/SQLite;
   this rename does not complete production launch gates.

The local QA backend was started with a disposable data directory at
`/private/tmp/mapple-rename-qa` and port 8094; it may need restarting. It uses
`HELIO_DESKTOP_DATA_DIR` and `desktop/launcher.py --no-open --port 8094`.
Isolated test containers use project `helio-verify` and
`deploy/docker-compose.test.yml`; stop only these test resources after checks.

Use the connected Mac to continue this same conversation so local files,
credentials and tools stay available. A separate cloud checkout needs the
published rename commit and its own environment setup. Never copy credentials
into a handoff.
