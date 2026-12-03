# Mapple frontend

The maintained React/TanStack website and signed-in application. API requests
share the FastAPI origin in deployment.

Use Node.js 22+ and npm. From this directory:

```sh
npm ci
npm run dev
```

Development API requests proxy to `HELIO_DEV_API_TARGET`, defaulting to
`http://127.0.0.1:8081`. Run the backend separately or use root Docker Compose.

## Build and verify

```sh
npm run build
npx tsc --noEmit
npm test
```

The root Dockerfile and desktop launcher serve `.output/public/_shell.html`
and the hashed assets. A separate Node server is not required.

## Routes and assets

Public pages retain the approved black/red layout and the directory at
`/pages`. Account services include `/workspace`, `/account`, `/team-settings`,
`/billing` and `/pay`; signup, login, password reset and invite acceptance
use the real API. Payment return pages require server confirmation.

Canonical assets are `public/media/brain.glb`, `brain.svg`, and
`rotating-ring.mp4`. Logo/favicon PNGs are intentional brand assets.
The optional `scripts/prepare-brain.mjs` accepts an original point-cloud
directory explicitly; the build needs no retired frontend folder.

Browser checks are `scripts/verify-app.mjs` and `scripts/verify-ui.mjs`.
Older informational templates still need the content review in the
[project handbook](../docs/MAPPLE-PROJECT-HANDBOOK.md).
