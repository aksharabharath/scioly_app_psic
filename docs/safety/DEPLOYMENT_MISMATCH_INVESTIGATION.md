# Deployment mismatch investigation

> **Historical snapshot (2026-12-20).** This report describes production at git `a74170e` and local uncommitted safety work at that time. **Do not cite as current production SHA.** For guest **configuration** on `pipscioly.vercel.app`, use ``docs/evidence/validation/production_spotcheck_2026-12-21.md`` (commit with evidence bundle) and [privacy_safety_audit.md](../evidence/validation/privacy_safety_audit.md) (2026-12-21). Deployed commit on Vercel remains **not independently verified** as of remediation (2026-12-21).

**Date:** 2026-12-20 (investigation snapshot)
**Production URL (snapshot era):** https://pipscioly.vercel.app
**Vercel project:** `scioly_app_psic` (linked in `.vercel/project.json`)

> **Read the body below as a historical record only.** It describes findings on **2026-12-20** when production was associated with git **`a74170e`**. It is **not** a claim about the deployment SHA or file sizes on pipscioly.vercel.app today. For current guest **configuration** spot-checks (not deploy SHA), use `docs/evidence/validation/production_spotcheck_2026-12-21.md` (workspace / submission copy).

## Executive summary (historical — 2026-12-20)

At the time of this investigation, production was reported to match **GitHub `main` at commit `a74170e`** (“Fix Turso database initialization”). Local safety hardening in the workspace was described as **not yet** on `origin/main`. **Do not** treat this executive summary as current production truth without re-verifying in Vercel.

---

## Evidence: production commit association

| Source | SHA / artifact |
|--------|----------------|
| Local `HEAD` | `a74170e751eefcd3f7925d7362b977ead2e7eb57` |
| `origin/main` (GitHub) | `a74170e` (same) |
| Production `index.html` size | **17,221** bytes |
| `git show origin/main:public/index.html` size | **17,221** bytes |
| Local `public/index.html` (uncommitted) | **18,226** bytes |
| Production HTML contains | `Deepgram handles voice. Fireworks processes lesson answers.` |
| `origin/main` HTML | Same string (matches) |
| Production `app.js` | No `isBrowserRecognitionAllowed` (matches `origin/main`) |

`lib/privacy-features.mjs` **does not exist on `origin/main`** (`fatal: path exists on disk, but not in origin/main`).

---

## Root cause by symptom

### 1. Older frontend on production

**Cause:** Static `outputDirectory: public` is deployed from Git. Local edits to `public/index.html`, `public/app.js`, `public/dashboard.js`, `public/voice.js`, `public/provider-notice.mjs` (untracked), etc. were never pushed.

**Not caused by:** Vercel cache alone (content matches `origin/main` byte-for-byte on index).

### 2. Guest AI ignores privacy gates

**Cause (server, `origin/main`):** `lib/guest-handlers.mjs`:

```javascript
aiAvailable: Boolean(env.FIREWORKS_API_KEY),
```

`lib/diagnose.mjs`:

```javascript
if (useAi && env.FIREWORKS_API_KEY) { /* Fireworks */ }
```

Production has `FIREWORKS_API_KEY` in Vercel env → `GET /api/guest/config` reports `aiAvailable: true` and `POST /api/guest/diagnose` with `useAi: true` returns `source: "deepseek"`.

**Cause (client, same commit):** Guest loads config → sets `aiAvailable` → `handleAnswer` sends `useAi: aiAvailable`.

**Local fix (already written, not deployed):** `lib/privacy-features.mjs` + `fireworksProcessingAllowed()` in guest-handlers, diagnose, coach, etc.

### 3. Create Account button still visible

**Cause (`origin/main`):** `drawSignedOutHome` in `public/dashboard.js` always wires **Create account** unless `guestOnlyHost`. It does **not** read `registrationOpen`.

**Local fix (not deployed):** Hide `[data-action="create-account"]` when `handlers.registrationOpen` is false; `app.js` passes `account.isRegistrationOpen()` into signed-out handlers.

**Note:** Production API can report `registrationOpen: false` (e.g. `CIRCUIT_LAB_REGISTRATION=closed`) while the **landing template** still shows the button — API/UI mismatch on old frontend only.

### 4. Security headers differ from repository

**Cause:** `vercel.json` on **`origin/main` has no `headers` block**. The CSP / X-Frame-Options / Permissions-Policy block exists only in **local uncommitted** `vercel.json`.

Production API routes still set `X-Content-Type-Options` and `Referrer-Policy` via `lib/http.mjs` / `accounts.mjs` on JSON responses; static HTML from the CDN does not get the repo’s intended full header set until `vercel.json` ships.

### 5. Registration closed on API but open logic on old `access.mjs`

On `origin/main`, `resolveRegistrationOpen` returns **true** when Turso accounts + public HTTPS (unless env override). Production observed `registrationOpen: false` → consistent with **`CIRCUIT_LAB_REGISTRATION=closed`** (or similar) in Vercel env, not with local `access.mjs` (uncommitted) that removes Turso-auto-open.

---

## Files that must be included in the deploy commit

**Modified (tracked):** `access.mjs`, `accounts.mjs`, `lib/guest-handlers.mjs`, `lib/diagnose.mjs`, `lib/coach-handlers.mjs`, `lib/authenticated-api.mjs`, `lib/speech-handlers.mjs`, `lib/app-runtime.mjs`, `transcribe.mjs`, `vercel.json`, `public/*` (app, account, dashboard, index, privacy, voice), tests, docs.

**Untracked — required at runtime (deploy will break or gates incomplete if omitted):**

- `lib/privacy-features.mjs`
- `public/privacy-account.mjs`
- `public/provider-notice.mjs`

**Recommended in same commit:** `privacy-pass2.test.mjs`, `security-hardening.test.mjs`, `browser-speech.test.mjs`, other safety tests.

---

## Minimal fix plan (operator)

1. Review local diff (`git diff`, `git status`).
2. **Single commit** (or small series) pushing safety work to `main` — no new feature work.
3. Vercel auto-deploy from GitHub **or** `vercel deploy --prod` from linked project.
4. **Do not change** Vercel env to enable AI/voice/browser speech.
5. Confirm env: `CIRCUIT_LAB_REGISTRATION` unset or `closed`; leave `PIP_*` unset.
6. Re-run [PRODUCTION_VERIFICATION_REPORT.md](./PRODUCTION_VERIFICATION_REPORT.md) checks (curl + browser).

---

## Post-deploy verification targets

| Check | Required |
|-------|----------|
| `GET /api/guest/config` → `aiAvailable` | `false` |
| `POST /api/guest/diagnose` + `useAi: true` | `source: "local"` |
| `GET /api/config` (authenticated) | `transcriptionAvailable` / `ttsAvailable` / `browserSpeechRecognitionAvailable` false |
| Register API | 403 when closed |
| Landing UI | **Create account** hidden when `registrationOpen: false` |
| `index.html` | No “Deepgram handles voice…”; Section F mentions localStorage ack |
| Response headers on `/` | CSP, X-Frame-Options, Permissions-Policy per `vercel.json` |
| `app.js` | Contains `isBrowserRecognitionAllowed` or `browserSpeechRecognitionAllowed` |

---

## What not to do

- Do not enable external processing flags on production to “fix” behavior.
- Do not remove `FIREWORKS_API_KEY` as a substitute for gates unless operator chooses key rotation separately.
- No broad refactor — shipping existing local commit is sufficient.