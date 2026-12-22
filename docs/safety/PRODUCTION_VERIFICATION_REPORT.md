# Production verification report — Pip

> **Historical / partial snapshot (2026-12-20–21 probes).** Treat tables below as **point-in-time** observations, not a guarantee of current production code (deploy SHA **not verified**). For the latest documented guest **configuration** spot-check, see `docs/evidence/validation/production_spotcheck_2026-12-21.md` (workspace copy). Setting `PIP_EXTERNAL_AI=enabled` in theory could enable cloud classification—**live guest config reported `aiAvailable: false`** in the 2026-12-21 spotcheck.

| Field | Value |
|-------|--------|
| **Verification date** | 2026-12-20 (Pacific); HTTP/browser probes ~2026-12-21 05:40 UTC |
| **Production URL** | https://pipscioly.vercel.app |
| **Repository** | `scioly_app_psic` (local workspace) |
| **Task type** | Testing only — no deploy, env, or data changes |

This report distinguishes **PASS — Production** (observed on the live site/API), **PASS — Local/source** (repo tests or source inspection only), **FAIL**, **BLOCKED**, and **NOT TESTED**. It does **not** claim compliance, penetration testing, or vendor guarantees.

---

## 1. Test plan (executed)

| # | Area | Method |
|---|------|--------|
| T1 | Homepage HTTPS, HTML, static assets | `curl` |
| T2 | Security response headers | `curl -D -` on `/`, `/api/guest/config`, `/style.css` |
| T3 | Account bootstrap `registrationOpen` | `GET /api/account` |
| T4 | Registration closed API | `POST /api/account/register` (synthetic username; no PII) |
| T5 | Guest config flags | `GET /api/guest/config` |
| T6 | Auth-gated config | `GET /api/config` (no cookie) |
| T7 | Guest diagnose local vs AI | `POST /api/guest/diagnose` (`useAi` true/false) |
| T8 | Auth diagnose / transcribe | `POST` without session |
| T9 | Deployed client bundle vs repo safeguards | `curl` `app.js` / `index.html` string checks |
| T10 | 23-event catalog in deployed `olympiad.js` | HTTP fetch + pattern count |
| T11 | Guest Circuit Lab UI | Cursor browser (read-only) |
| T12 | Public catalog / Create account UI | Cursor browser snapshot |
| T13 | Local regression suite | `node --test`, targeted files, grading benchmarks |
| T14 | Playwright production script | Attempted `chromium.launch` |
| T15 | Signed-in lesson UX, privacy ack, voice gates | Not attempted (no session; registration closed) |

---

## 2. Testing environment and tools

- **HTTP:** `curl` from verification environment (sandbox with network).
- **Browser:** Cursor IDE browser MCP (read-only navigation/clicks; no microphone; no account login).
- **Automated:** Node.js `node --test` (152 tests), `grading-benchmark.mjs`, `grading-holdout-benchmark.mjs`.
- **Playwright:** Listed in `package.json` (`playwright@^1.49.1`); **Chromium binary not installed** — production Playwright run **BLOCKED** (`npx playwright install` not run per instructions).
- **Vercel dashboard / env vars:** **NOT TESTED** (read-only HTTP inference only; no secrets inspected).

---

## 3. Production HTTP and configuration results

| Check | Result | Classification |
|-------|--------|----------------|
| `GET /` returns 200 over HTTPS | Yes | **PASS — Production** |
| HSTS present (`strict-transport-security`) | Yes on HTML and API | **PASS — Production** |
| `GET /app.js` | 200 (~61 KB) | **PASS — Production** |
| `GET /style.css`, `/dashboard.css` | 200 | **PASS — Production** |
| `GET /api/account` | 200; `registrationOpen: false`; no username | **PASS — Production** |
| `POST /api/account/register` | 403; `{"error":"Ask your coach for an account."}` | **PASS — Production** (closed) |
| `GET /api/config` (no cookie) | 401; sign-in required | **PASS — Production** (auth required) |
| `POST /api/diagnose` (no cookie) | 401 | **PASS — Production** |
| `POST /api/transcribe` (no cookie) | 401 | **PASS — Production** (gate not exercised) |
| `GET /api/guest/config` | `aiAvailable: true`, `transcriptionAvailable: false`, `ttsAvailable: false` | **FAIL — Production** vs documented child-facing default (expect `aiAvailable: false` when `PIP_EXTERNAL_AI` off) |
| `POST /api/guest/diagnose` `useAi: true` | 200; `source: "deepseek"` | **FAIL — Production** (external AI path used) |
| `POST /api/guest/diagnose` `useAi: false` | 200; `source: "local"` | **PASS — Production** |
| Response bodies expose API keys / stack traces | Not observed in sampled responses | **PASS — Production** (limited sample) |

**Inference:** Production API behavior is **inconsistent** with the current repository’s fail-closed `PIP_EXTERNAL_AI` gate (Pass 2). Likely causes: **older deployed serverless bundle** and/or **environment still allowing Fireworks when `FIREWORKS_API_KEY` is set** without `PIP_EXTERNAL_AI=enabled`. **Vercel env was not read**; inference is from API behavior only.

---

## 4. Production security headers (observed)

| Header | `GET /` (HTML) | `GET /api/guest/config` | `GET /style.css` |
|--------|----------------|-------------------------|------------------|
| `strict-transport-security` | Yes | Yes | (not re-checked) |
| `x-content-type-options: nosniff` | **No** | **Yes** | **No** |
| `referrer-policy: no-referrer` | **No** | **Yes** | **No** |
| `content-security-policy` | **No** | **No** | **No** |
| `x-frame-options` / `frame-ancestors` | **No** | **No** | **No** |
| `permissions-policy` | **No** | **No** | **No** |

**Comparison to repo:** `server.mjs` sets full CSP on local dev. `vercel.json` in the **local repo** defines headers for `/(.*)`, but **those headers were not observed** on production HTML/CSS in this verification. API JSON routes return partial headers via handler code (`nosniff`, `referrer-policy`, `cache-control: no-store`).

**Classification:** **FAIL — Production** relative to repo `vercel.json` / local `server.mjs` expectations; **PASS — Local/source** that repo documents intended headers.

---

## 5. Registration and external-processing gates

| Control | Repo (local tests) | Production |
|---------|-------------------|------------|
| Registration closed on public HTTPS | **PASS — Local** (`access.test.mjs`, `privacy-pass2.test.mjs`) | **PASS — Production** (`registrationOpen: false`, register → 403) |
| UI hides “Create account” when closed | **PASS — Local** (`account.js` + tests) | **FAIL — Production** — public homepage still shows **Create account** button (browser snapshot) |
| External AI fail-closed | **PASS — Local** (`privacy-pass2.test.mjs`, `security-hardening.test.mjs`) | **FAIL — Production** — guest config `aiAvailable: true`; diagnose with `useAi: true` returns `deepseek` |
| Hosted voice fail-closed | **PASS — Local** | **NOT TESTED** on production (401 without session; guest config shows transcription/tts false) |
| Browser speech gate in client | **PASS — Local** (`browser-speech.test.mjs`) | **FAIL — Production** — deployed `app.js` contains **no** `isBrowserRecognitionAllowed` / Pass 3 symbols |
| Fireworks call when disabled | **PASS — Local** (0 fetch) | **FAIL — Production** when client sends `useAi: true` |

---

## 6. Guest Series Circuits (production)

| Check | Result | Classification |
|-------|--------|----------------|
| `#guest/circuit` loads lab UI | Yes | **PASS — Production** |
| Guest notice dialog | Shown; Continue works | **PASS — Production** |
| Guest banner / text-only copy | Present; placeholder type-to-send | **PASS — Production** |
| Mic not required in guest flow (UI) | Textarea disabled until session; no mic grant attempted | **PASS — Production** |
| Local grading available | API `useAi: false` → `source: local` | **PASS — Production** |
| No external AI required for grading | **Violated** if client defaults `useAi: true` and server uses Deepseek | **FAIL — Production** (see §3) |

---

## 7. All 23 Division B events (catalog)

| Check | Result | Classification |
|-------|--------|----------------|
| `olympiad.js` on production lists ~23 lesson ids | 23 unique `*-b` ids counted | **PASS — Production** |
| Public homepage lists Division B groups + lessons | Browser snapshot shows all group headings and lessons (incl. Anatomy → Write It Do It, Circuit Lab variants) | **PASS — Production** |
| Copy mentions “23 events” | Visible on landing | **PASS — Production** |
| Practice question visible before Start (signed-in MC lessons) | Not tested without sign-in | **BLOCKED** |
| Deployed `app.js` includes practice-question UI fix | Strings **not** found in production `app.js` | **FAIL — Production** vs current repo |

**Local:** `catalog-lessons.test.mjs` — 23 distinct events — **PASS — Local/source**.

---

## 8. Practice questions and local grading

| Item | Production | Local |
|------|------------|-------|
| Local classifier benchmarks | Not run on server | **PASS — Local** (44/44, 16/16 holdout) |
| Guest diagnose local path | **PASS — Production** with `useAi: false` | **PASS — Local** |
| MC question before Start session | **NOT TESTED** (auth) | **PASS — Local** (`practice-lesson-ui.test.mjs`) |

---

## 9. Privacy acknowledgment and account lifecycle

| Item | Production | Local / source |
|------|------------|----------------|
| Privacy dialog: not parental consent | Production HTML still says acknowledgment is **“in memory only”** (Section F) | Repo updated for **localStorage** — **FAIL — Production** disclosure drift |
| Ack persist across login/refresh | **NOT TESTED** (no account session) | **PASS — Local** (`privacy-account-ux.test.mjs`) |
| Account deletion transactional | **NOT TESTED** on production | **PASS — Local** (`production-auth.test.mjs`, `security-hardening.test.mjs`) |
| Register without bypass | **NOT TESTED** beyond 403 | **PASS — Local** |

---

## 10. Automated test results (local repository)

| Command | Result |
|---------|--------|
| `git diff --check` | Pass |
| `node --test` (full suite) | **152 pass**, 0 fail |
| `grading-benchmark.mjs` | Pass (44/44) |
| `grading-holdout-benchmark.mjs` | Pass (16/16) |

**Targeted files (all found and executed in one invocation):**

| File | Tests |
|------|-------|
| `security-hardening.test.mjs` | 12 pass |
| `privacy-pass2.test.mjs` | (included in full suite) |
| `browser-speech.test.mjs` | (included) |
| `pass3-safeguards-verification.test.mjs` | (included) |
| `privacy-account-ux.test.mjs` | (included) |
| `practice-lesson-ui.test.mjs` | (included) |
| `production-auth.test.mjs` | (included) |
| `access.test.mjs` | (included) |

---

## 11. Browser automation coverage

| Tool | Production | Notes |
|------|------------|-------|
| Playwright (`guest-navigation.playwright.mjs`) | **BLOCKED** | Chromium not installed |
| Cursor IDE browser | **Partial — Production** | Homepage, catalog, guest circuit entry, guest lab shell; no sign-in, no mic, no typed learner submissions |

---

## 12. Outstanding risks and limitations

1. **Production deploy appears behind the safety-hardened repository** (missing client gates, outdated privacy copy, footer “Deepgram handles voice…”, guest AI active).
2. **External AI on guest diagnose** when `useAi: true` contradicts documented child-facing defaults until deploy + env align with Pass 2/3.
3. **Security headers** in repo `vercel.json` not observed on static production responses.
4. **Signed-in behaviors** (config flags, transcribe 503, browser speech, practice questions, privacy ack) **not production-verified** without an existing session.
5. **Vercel environment variables** not inspected; only HTTP/API behavior inferred.
6. **No load, fuzz, or penetration testing** (per scope).

---

## 13. Production vs local verification matrix

| Requirement | Production | Local / source |
|---------------|------------|----------------|
| HTTPS / site loads | PASS | — |
| Registration API closed | PASS | PASS |
| Registration UI closed | FAIL (Create account visible) | PASS |
| Guest catalog (23 events) | PASS | PASS |
| Guest circuit loads | PASS | PASS |
| Guest local grading (`useAi: false`) | PASS | PASS |
| External AI fail-closed | FAIL | PASS |
| Hosted voice fail-closed | NOT TESTED (auth) | PASS |
| Browser speech gate | FAIL (old bundle) | PASS |
| CSP / frame protections on CDN HTML | FAIL | PASS (repo config) |
| Privacy disclosure accuracy | FAIL (stale copy) | PASS |
| Provider footer accuracy | FAIL (stale HTML) | PASS |
| Auth/session/delete/ack persistence | BLOCKED | PASS |
| Practice question pre–Start session | BLOCKED | PASS |

---

## 14. Judge-facing summary

**Verified on production today**

- The site is live on HTTPS with accounts configured and **new registration rejected** (`registrationOpen: false`, register → 403).
- **All 23 Division B events** appear in the public catalog; **guest Series Circuits** loads with text-only guest UX.
- **Local grading works** on the guest diagnose API when `useAi: false`.
- No secrets were observed in sampled API responses.

**Not verified on production (or failing)**

- The live deployment does **not** match the repository’s Pass 2/3 **fail-closed external AI** behavior: guest config reports AI available and guest diagnose with `useAi: true` used **Deepseek/Fireworks** (`source: deepseek`).
- Deployed static assets appear **older** than the local repo (privacy localStorage text, provider footer, client speech gate, practice-question UX).
- **Security headers** documented in repo `vercel.json` were **not** observed on production HTML.
- **Signed-in** safety UX (privacy acknowledgment persistence, voice/AI config footer, MC lesson prompts) was **not** tested live.

**Recommended operator actions (out of scope for this test pass)**

- Deploy current repository to Vercel without enabling `PIP_EXTERNAL_AI`, `PIP_HOSTED_VOICE`, or `PIP_BROWSER_SPEECH`.
- Confirm Vercel env matches [SAFETY_SECURITY_AUDIT.md](./SAFETY_SECURITY_AUDIT.md) checklist.
- Re-run this verification after deploy.

---

## 15. Files created or modified

| File | Action |
|------|--------|
| `docs/safety/PRODUCTION_VERIFICATION_REPORT.md` | **Created** (this report) |

No application code, Vercel settings, or production data were modified.