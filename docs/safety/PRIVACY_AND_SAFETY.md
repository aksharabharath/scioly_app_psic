# Privacy and Safety — Science Olympiad Lab (Pip)

This document describes how Pip handles data for the **2027 Presidential Super Intelligence Challenge, Standard Track** project. It reflects the current implementation, not legal advice, and does not claim compliance with COPPA, FERPA, or any other regulation.

## Summary for students and coaches

- Pip runs in **two deployment modes**; data handling depends on which one you use (see below).
- Use a **non-identifying username** on the full local server and avoid personal information in prompts.
- **AI and voice features can be wrong**; verify science with coaches and official Science Olympiad materials.
- Pip is **practice**, not an official score or a replacement for adult instruction.
- The in-app **Privacy & Safety** dialog and the separate **Guest Circuit Lab notice** explain what applies to each mode.

## Two deployment modes

### Vercel guest Circuit Lab (no account)

Public hosts (for example `pipscioly.vercel.app`) always expose the **guest** APIs. **Signed-in accounts** are available on production when `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` are configured (see [VERCEL_PRODUCTION_ACCOUNTS.md](../process/VERCEL_PRODUCTION_ACCOUNTS.md)).

**Guest path (no sign-in):**

| Topic | Guest deployment |
|-------|------------------|
| Lessons | **Series Circuits** interactive demo without sign-in; other events need an account when storage is configured |
| Accounts | **Guest path** — no sign-in, registration, or saved progress while using the guest demo only |
| Input | **Text-only** — no microphone, Deepgram transcription, or hosted TTS |
| Meter readings | Computed locally by Pip’s circuit code in the browser |
| Explanation checking | **Local** `grading.mjs` rules by default; optional **Fireworks/DeepSeek** only when `PIP_EXTERNAL_AI=enabled` and `FIREWORKS_API_KEY` is set |
| Deepgram | **Not used** on this deployment |

Guest explanation text **may** be sent to Fireworks only when **both** `PIP_EXTERNAL_AI=enabled` and `FIREWORKS_API_KEY` are set; with default production flags, guest checking stays local.

### Signed-in accounts (Vercel production with Turso, or local `node server.mjs`)

When account storage is configured, Pip stores usernames, salted password hashes, session token hashes, and lesson progress in **Turso (libSQL) on Vercel** or a **local SQLite file** in development. Signed-in users can access the full lesson catalog, `/api/coach`, `/api/diagnose`, and optional Deepgram voice when keys are set. Users can **delete their account** from the account dialog (sessions and progress rows removed).

See sections below for database contents, Fireworks, and Deepgram.

## Architecture overview

```
Browser (student)
  ├── Static UI (lesson logic, local classifiers)
  ├── Microphone → optional Deepgram transcription (/api/transcribe)
  ├── Lesson answers → server (/api/diagnose, /api/coach)
  └── Pip speech → optional Deepgram TTS (/api/speech)

Node server (loopback)
  ├── SQLite — accounts, sessions, progress
  ├── API keys (environment / .env — not in git)
  └── Optional upstream calls — Fireworks (DeepSeek), Deepgram
```

## Data stored locally (SQLite)

The server database (default: `.data/circuit-lab.sqlite`) stores:

| Data | Purpose |
|------|---------|
| Username | Sign-in identifier (normalized to lowercase) |
| Salt + scrypt password hash | Authentication |
| Hashed session token | Session cookie validation |
| Progress flags | Circuit Lab milestones (`series_applied`, `switch_applied`) |
| Lesson IDs | Completed practice lessons |

The database file is chmod `600` when on disk; the parent `.data/` directory is created with restrictive permissions.

### Not persisted in SQLite (current implementation)

- Voice recordings submitted for transcription
- Transcripts returned from Deepgram
- Student free-text answers and model classifications from `/api/diagnose` or `/api/coach`
- Generated speech audio from Deepgram

Some tutoring text and short audio clips may remain **in browser tab memory** until reload, sign-out, or cache eviction (see `hosted-voice.js` / README).

## Data transmitted to Fireworks AI

When `PIP_EXTERNAL_AI=enabled` and `FIREWORKS_API_KEY` is set, authenticated requests to `/api/diagnose` and `/api/coach` may send:

- Student answer text (length-limited on the server)
- Lesson stage, circuit parameters, or exploration context
- Recent exploration history (coach mode)

Fireworks hosts DeepSeek for classification, tutoring replies, and visual coaching. Provider handling of submitted content is governed by [Fireworks](https://fireworks.ai/) policies; do not assume zero retention.

## Data transmitted to Deepgram

When `PIP_HOSTED_VOICE=enabled` and `DEEPGRAM_API_KEY` is set:

| Route | Payload |
|-------|---------|
| `/api/transcribe` | Audio recording (supported formats, max 2 MB) |
| `/api/speech` | Text chunks of Pip’s spoken lines |

Transcripts and audio are returned to the browser through the server; the server does not write them into SQLite.

## Browser speech recognition

Browser `SpeechRecognition` is **off by default** (`PIP_BROWSER_SPEECH=enabled` required). When disabled, students type answers; Pip does not call the recognition API. When enabled, the browser or device vendor—not Pip—may process audio under their policies. This is independent of Pip’s account database.

Signed-in privacy **acknowledgment** may be stored in browser **localStorage** per username on that device; it is **not** parental or legal consent. See section F of the in-app privacy dialog.

## Authentication and session security

- Passwords are hashed with **scrypt**; salts are per user.
- Session tokens are random; only **SHA-256 hashes** are stored.
- Session cookies are **HttpOnly**, **SameSite=Strict**, and **Secure** when the connection is HTTPS.
- Invalid or duplicate session cookies are rejected; expired sessions are deleted.
- Login failures use constant-time hash comparison to reduce timing leaks on usernames.

## Public demo risks

A Quick Tunnel or similar public HTTPS URL can expose the app to anyone with the link. Risks include:

- Unwanted account use if registration is open
- Provider API usage (cost and data processing) from anonymous visitors
- SQLite data on the demo host accumulating usernames and progress

**Default (Pass 2):** When `CIRCUIT_LAB_HTTPS_ORIGIN` is a public HTTPS proxy (not `*.ts.net`), **registration is closed** unless `CIRCUIT_LAB_REGISTRATION=open` or `allowlist` (with a valid `CIRCUIT_LAB_REGISTRATION_ALLOWLIST`) is set intentionally. Turso account storage alone does **not** open registration.

**External AI and hosted voice (Pass 2):** Processing by Fireworks or Deepgram is **disabled by default** on all hosts. Operators must set `PIP_EXTERNAL_AI=enabled` and/or `PIP_HOSTED_VOICE=enabled` after review, in addition to API keys. See [PASS2_CHILD_PRIVACY_SAFEGUARDS.md](./PASS2_CHILD_PRIVACY_SAFEGUARDS.md).

Existing accounts can still **sign in**. Lesson previews may still be visible depending on UI flow.

The SQLite file on the demo machine may contain all demo accounts; treat it as sensitive. Do not publish database files or `.env` files.

## Rate limits and limitations

The server applies **in-memory per-minute limits** (see `access.mjs`):

- Login/signup attempts per client and globally
- Paid provider routes (`/api/transcribe`, `/api/diagnose`, `/api/speech`, `/api/coach`) per signed-in user and globally

**Important:** These limits are **not** a financial spending cap. They only reduce abusive request volume until the process restarts. A determined user or many users can still incur provider charges up to your API account limits.

Configure **provider-side budgets, alerts, and keys with least privilege** for any public demo.

## Safe use for middle-school students

- Supervise first-time use; review the in-app **Privacy & Safety** notice together.
- Obtain **parent/guardian and school/team permission** as required by your organization.
- Reinforce: no full names, contact info, or passwords in the tutor.
- Treat AI diagrams and explanations as **drafts** to check against textbooks and coaches.
- Use Pip for Science Olympiad **practice**, not for emergencies or medical questions.

## AI accuracy limitations

- Local pattern classifiers handle some Circuit Lab stages without a cloud model.
- DeepSeek responses can misstate science, misread the circuit, or hallucinate diagrams.
- Generated sketches are approximate; meter values on the client remain authoritative for the interactive circuit.

## Known gaps

| Gap | Notes |
|-----|--------|
| No verifiable parental consent | Privacy acknowledgement ≠ VPC; see Pass 2 doc |
| No centralized audit log of provider calls | Operational monitoring is host-dependent |
| Provider-held data after delete | Account delete does not purge Fireworks/Deepgram/Turso backups |
| Local sample research docs | Interview guides are separate; participant notes belong in `docs/research/private/` (git-ignored) |

Self-service **account deletion** is available in the account dialog. Signed-in privacy acknowledgement may be stored in browser **localStorage** per username.

## In-app disclosure

- **Privacy & Safety** (`#privacy-dialog` in `public/index.html`) — compares guest vs full-server handling (sections A–F).
- **Guest Circuit Lab notice** (`#test-drive-dialog`) — short acknowledgement before the guest demo only; unchanged copy, separate from the general privacy dialog.
- On the full server, a first-use gate may appear before lessons or **Start session** (microphone). For signed-in users, acknowledgement may be remembered in browser **localStorage** per username on that device; it is **not** legal or parental consent.

## Operational checklist — public demos

- [ ] Set `CIRCUIT_LAB_HTTPS_ORIGIN` to the tunnel’s HTTPS origin.
- [ ] Leave registration **closed** unless intentionally recruiting users (`open` = unrestricted, or `allowlist` + pilot usernames only).
- [ ] Restrict who receives the demo URL; prefer Cloudflare Access or similar when feasible.
- [ ] Set Fireworks and Deepgram **usage limits/alerts**; use dedicated API keys for demos.
- [ ] **Stop the tunnel** when the demo ends.
- [ ] Never commit or share `.env`, API keys, or `.data/*.sqlite`.
- [ ] Remind participants not to enter personal information.
- [ ] Review provider dashboards after the demo for unexpected usage.

## Environment reference

| Variable | Effect on privacy / access |
|----------|----------------------------|
| `CIRCUIT_LAB_HTTPS_ORIGIN` | Enables public-demo mode detection; required for correct Secure cookies behind HTTPS |
| `CIRCUIT_LAB_REGISTRATION` | `closed` / `open` / `allowlist` (pilot); unset — open on loopback, **closed** on public HTTPS |
| `CIRCUIT_LAB_REGISTRATION_ALLOWLIST` | Comma-separated pilot usernames when mode is `allowlist` (max 50; invalid → closed) |
| `PIP_EXTERNAL_AI` | Must be `enabled` to allow Fireworks processing (default off); API key alone is **not** enough |
| `PIP_HOSTED_VOICE` | Must be `enabled` to allow Deepgram STT/TTS on `/api/transcribe` and `/api/speech` (default off) |
| `PIP_BROWSER_SPEECH` | Must be `enabled` for in-browser `SpeechRecognition` in the client (vendor-dependent; **not** Deepgram hosted voice) |
| `FIREWORKS_API_KEY` | Fireworks key (gated by `PIP_EXTERNAL_AI`) |
| `DEEPGRAM_API_KEY` | Deepgram key (gated by `PIP_HOSTED_VOICE`) |
| `CIRCUIT_LAB_DB` | Path to SQLite file (protect this file) |

## Related files

- Repository root `.env.example` — copy to `.env.local` for local gates and credentials (never commit secrets)
- `accounts.mjs` — persistence and cookies
- `access.mjs` — public demo detection, registration policy, rate limits
- `transcribe.mjs` — Deepgram STT proxy
- `server.mjs` — routing and provider integration
- `public/privacy.js` — disclosure UI and session acknowledgement
- `docs/research/PRIVATE_RESEARCH_GUIDE.md` — qualitative research data (if used)

## Revision history

| Date | Change |
|------|--------|
| 2026-12-17 | Initial safety documentation (PSIC Priority 1) |
| 2026-12-20 | Split guest (Vercel) vs full local server in docs and in-app Privacy & Safety dialog |