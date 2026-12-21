# Vercel production — accounts, lessons, and database

Pip on Vercel serves static files from `public/` and Node serverless functions under `api/`.

## Required environment variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `CIRCUIT_LAB_HTTPS_ORIGIN` | **Yes** | Canonical public origin, e.g. `https://pipscioly.vercel.app` (origin guard + registration defaults). |
| `TURSO_DATABASE_URL` | **Yes for accounts** | Turso/libSQL database URL (`libsql://…`). Without this, `/api/account/*` returns **503** on Vercel. |
| `TURSO_AUTH_TOKEN` | **Yes for accounts** | Turso auth token for the database above. |
| `CIRCUIT_LAB_REGISTRATION` | Optional | `open` or `closed`. Default: **open** on public HTTPS when Turso is configured; **closed** on public HTTPS without accounts. |
| `FIREWORKS_API_KEY` | Optional | AI tutoring and explanation checking when enabled. |
| `DEEPGRAM_API_KEY` | Optional | Hosted transcription and TTS for signed-in sessions. |

Do **not** set `CIRCUIT_LAB_DB` on Vercel. Local SQLite files are not persistent on serverless.

## Turso setup (one-time)

1. Create a database at [https://turso.tech](https://turso.tech) (or via `turso` CLI).
2. Copy the **libSQL URL** and **auth token** into Vercel project environment variables for Production (and Preview if desired).
3. Redeploy. Schema migrations run automatically on first API request.

## API routes on Vercel

| Route | Auth | Notes |
|-------|------|-------|
| `GET /api/account` | Optional | Session bootstrap |
| `POST /api/account/register` | No | Registration when open |
| `POST /api/account/login` | No | |
| `POST /api/account/logout` | No | |
| `POST /api/account/delete` | Session | Deletes user-owned rows |
| `PUT /api/account/progress` | Session | |
| `GET /api/guest/config` | No | Guest Series Circuits |
| `POST /api/guest/diagnose` | No | Guest grading |
| `GET /api/config` | Session | Feature flags |
| `POST /api/diagnose` | Session | Circuit Lab grading |
| `POST /api/coach` | Session | Guided practice |
| `POST /api/speech` | Session | TTS |
| `POST /api/transcribe` | Session | STT |

## Local development

```sh
npm ci
node server.mjs
```

Uses `.data/circuit-lab.sqlite` by default, or `CIRCUIT_LAB_DB=:memory:` for tests.

Optional: point `TURSO_DATABASE_URL` at a dev database to mirror production.

## Verification checklist after deploy

1. `GET /api/account` returns JSON (not 404/503).
2. Create account → signed in → refresh → still signed in.
3. Open a guided practice lesson → `POST /api/coach` returns 200 when signed in.
4. Guest `#guest/circuit` still works without sign-in.
5. Privacy dialog section B mentions signed-in accounts + Turso.