# Vercel — Guest Circuit Lab backend

This deployment serves the **static** Pip UI from `public/` and **guest-only** APIs:

- `GET /api/guest/config`
- `POST /api/guest/diagnose`

Signed-in accounts, SQLite progress, `/api/coach`, Deepgram, and the full `server.mjs` stack are **not** available on Vercel.

## Why not the full `server.mjs`?

- Guest diagnose does **not** use SQLite or sessions.
- The full server opens SQLite on disk and registers accounts — a poor fit for serverless/ephemeral storage.
- Vercel’s zero-config Node server detection would bundle the root `server.mjs` if it were uploaded; `.vercelignore` excludes it so only `api/guest/*` runs on the platform.

## Environment variables (Vercel dashboard)

| Variable | Required | Purpose |
|----------|----------|---------|
| `CIRCUIT_LAB_HTTPS_ORIGIN` | **Yes** for production | Canonical site URL, e.g. `https://pipscioly.vercel.app`. Enables origin checks and public-demo policy. |
| `PIP_EXTERNAL_AI` | No | Must be `enabled` to allow Fireworks processing. **Default off** even if `FIREWORKS_API_KEY` is set (`lib/privacy-features.mjs`). |
| `FIREWORKS_API_KEY` | No | Optional; used only when `PIP_EXTERNAL_AI=enabled` and the client sends `useAi: true`. Otherwise responses use local `grading.mjs` only. |

Vercel also sets `VERCEL_URL` / `VERCEL_BRANCH_URL`; those hosts are added to the allowlist automatically for preview deploys.

## Playwright / browser install

Guest E2E tests (`tests/browser/guest-navigation.playwright.mjs`, `npm run test:guest-nav`) are local-only. For CI or first-time dev:

```sh
npm ci
npx playwright install chromium
```

Or use installed Google Chrome (the script falls back to `channel: 'chrome'`).

## Local full app (unchanged)

```sh
node server.mjs
```

Use `node --env-file=.env` when testing production-style origin checks:

```sh
CIRCUIT_LAB_HTTPS_ORIGIN=https://pipscioly.vercel.app PORT=4328 node --env-file=.env server.mjs
```

## Vercel CLI (optional)

```sh
npm ci
npx vercel dev    # static + /api/guest/* (different port from local server.mjs)
npx vercel deploy --prebuilt   # after review; not run automatically from this repo
```

## Rate limiting caveat

`access.mjs` keeps counters **in memory per function instance**. On Vercel, limits are best-effort (not global across instances). Abuse still bounded per instance; consider Vercel firewall or upstream limits for strict caps.

## Deploy checklist

1. Commit `package.json`, `package-lock.json`, `vercel.json`, `api/guest/*`, `lib/*`, `.vercelignore`.
2. Set `CIRCUIT_LAB_HTTPS_ORIGIN` to the production URL.
3. Optionally set `FIREWORKS_API_KEY`.
4. Deploy; verify `GET /api/guest/config` and a guest explanation POST from the live site.