# Vercel production — accounts, lessons, and database

Pip on Vercel serves static files from `public/` and Node serverless functions under `api/`.

## Required environment variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `CIRCUIT_LAB_HTTPS_ORIGIN` | **Yes** | Canonical public origin, e.g. `https://pipscioly.vercel.app` (origin guard + registration defaults). |
| `TURSO_DATABASE_URL` | **Yes for accounts** | Turso/libSQL database URL (`libsql://…`). Without this, `/api/account/*` returns **503** on Vercel. |
| `TURSO_AUTH_TOKEN` | **Yes for accounts** | Turso auth token for the database above. |
| `CIRCUIT_LAB_REGISTRATION` | Optional | `closed`, `open`, or `allowlist`. Default on public HTTPS (e.g. production): **closed**. Set to `open` only after operator review. Use `allowlist` for a coach-controlled pilot. Local loopback defaults to **open** when unset. |
| `CIRCUIT_LAB_REGISTRATION_ALLOWLIST` | Required when mode is `allowlist` | Comma-separated pseudonym usernames (3–32 chars, same rules as login). Max **50** entries. Invalid or empty list **fails closed** (registration behaves as closed). Never commit real student names. |
| `PIP_EXTERNAL_AI` | Optional | Must be `enabled` to allow Fireworks/DeepSeek processing. Default: **off** even if `FIREWORKS_API_KEY` is set. |
| `PIP_HOSTED_VOICE` | Optional | Must be `enabled` to allow Deepgram STT/TTS. Default: **off** even if `DEEPGRAM_API_KEY` is set. |
| `PIP_BROWSER_SPEECH` | Optional | Must be `enabled` to allow browser `SpeechRecognition` in the client. Default: **off**. |
| `FIREWORKS_API_KEY` | Optional | Required for external AI only when `PIP_EXTERNAL_AI=enabled`. |
| `DEEPGRAM_API_KEY` | Optional | Required for hosted voice only when `PIP_HOSTED_VOICE=enabled`. |

Do **not** set `CIRCUIT_LAB_DB` on Vercel. Local SQLite files are not persistent on serverless.

## Turso setup (one-time)

1. Create a database at [https://turso.tech](https://turso.tech) (or via `turso` CLI).
2. Copy the **libSQL URL** and **auth token** into Vercel project environment variables for Production (and Preview if desired).
3. Redeploy. Schema migrations run automatically on first API request.

## API routes on Vercel

| Route | Auth | Notes |
|-------|------|-------|
| `GET /api/account` | Optional | Session bootstrap |
| `POST /api/account/register` | No | Registration when `open`, or when `allowlist` and username is listed |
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
2. Sign in with an existing account (new registration is closed unless `CIRCUIT_LAB_REGISTRATION=open`).
3. Open a guided practice lesson → `POST /api/coach` returns 200 when signed in.
4. Guest `#guest/circuit` still works without sign-in.
5. Privacy dialog section B mentions signed-in accounts + Turso.