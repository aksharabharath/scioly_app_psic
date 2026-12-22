# Post-deployment production verification — `aa7b0f9`

| Field | Value |
|-------|--------|
| **Date (Pacific)** | 2026-12-20 |
| **Production URL** | https://pipscioly.vercel.app |
| **Expected commit** | `aa7b0f9bd3fb6000d8c2388882dc1b2481c048db` |
| **Baseline** | [PRODUCTION_VERIFICATION_REPORT.md](./PRODUCTION_VERIFICATION_REPORT.md) |
| **Methods** | HTTPS (`curl` to production), read-only browser automation (Cursor IDE browser). **No** login, accounts, mic permission, or env changes. |
| **Tests rerun locally** | **No** (this pass is production-only) |

**Commit SHA on Vercel** was not read from the dashboard (out of scope). Deployment inferred from asset fingerprints matching `aa7b0f9`: `index.html` **18,226** bytes, updated privacy copy, gate behavior, `app.js` **~62,789** bytes with `isBrowserRecognitionAllowed` / `signedInProviderNotice`, `last-modified` **2026-12-21 ~05:53 UTC**.

---

## Results summary

| Area | Pass | Fail | Blocked |
|------|------|------|---------|
| Deployment & frontend | 7 | 0 | 1 |
| AI safety | 2 | 0 | 1 |
| Voice safety | 3 | 0 | 1 |
| Registration | 2 | 0 | 1 |
| Privacy disclosures | 3 | 0 | 1 |
| Security headers | 2 | 0 | 0 |

---

## Detailed checks

### Deployment and frontend

| Check | Result | Observed | Expected |
|-------|--------|----------|----------|
| Homepage HTTPS 200 | **PASS** | HTTP/2 200 | Success |
| `index.html` size (new build) | **PASS** | 18,226 bytes (was 17,221 pre-`aa7b0f9`) | Matches committed `index.html` |
| `app.js` loads | **PASS** | HTTP 200, ~62,789 bytes; contains `isBrowserRecognitionAllowed`, `signedInProviderNotice`, `Read the question below` | Pass 3 client bundle |
| `style.css` loads | **PASS** | HTTP 200, ~20,843 bytes | 200 |
| `dashboard.css` loads | **PASS** | HTTP 200, ~9,269 bytes | 200 |
| Obsolete footer “Deepgram handles voice…” | **PASS** | Absent from HTML; placeholder “Provider settings load when you sign in.” | No misleading static footer |
| 23 Division B lesson ids in `olympiad.js` | **PASS** | 23 unique `*-b` ids | 23 events |
| Public catalog UI lists all lessons | **BLOCKED** | Browser snapshot did not expose full catalog tree (timing/DOM); HTTP catalog data OK | 23 visible lesson cards |

### AI safety

| Check | Result | Observed | Expected |
|-------|--------|----------|----------|
| `GET /api/guest/config` → `aiAvailable` | **PASS** | `false`; also `browserSpeechRecognitionAvailable: false` | `false` |
| Guest diagnose synthetic `useAi: true` | **PASS** | `{"classification":"same-path","source":"local"}` | `source: "local"` (not `deepseek`) |
| `GET /api/config` flags (signed-in) | **BLOCKED** | `401` “Sign in to use Circuit Lab.” (no session) | `aiAvailable: false` when authenticated |

### Voice safety

| Check | Result | Observed | Expected |
|-------|--------|----------|----------|
| Guest config transcription/TTS | **PASS** | `transcriptionAvailable: false`, `ttsAvailable: false` | Off |
| `POST /api/transcribe` without session | **PASS** | `401` (auth required); not 200 from Deepgram | Unavailable without sign-in |
| Guest lab mic control | **PASS** (browser) | Guest circuit: textbox + Send only; **no** mic button in accessibility tree | Text-only guest; no mic |
| `/api/config` `browserSpeechRecognitionAvailable` | **BLOCKED** | Requires authenticated session | `false` |

### Registration and authentication

| Check | Result | Observed | Expected |
|-------|--------|----------|----------|
| `GET /api/account` → `registrationOpen` | **PASS** | `false` | `false` |
| Synthetic `POST /api/account/register` | **PASS** | Error: “New accounts are not open on this site…” (403) | 403, closed |
| Login with credentials | **BLOCKED** | Not attempted | N/A |
| **Create account** button hidden on landing | **BLOCKED** (browser) / **PASS** (indirect) | `dashboard.js` on CDN hides `[data-action="create-account"]` when `registrationOpen` is false; account dialog copy: “New sign-ups are closed…” (browser). Landing hero not fully enumerated in snapshot. | Hidden when closed |

### Privacy

| Check | Result | Observed | Expected |
|-------|--------|----------|----------|
| Updated Section F (localStorage ack) | **PASS** (browser) | “remembered in this browser’s local storage per username…” | Current wording |
| Gates “default: off on production” in dialog | **PASS** (browser) | External AI, hosted voice, browser speech, registration closed | Accurate disclosures |
| Obsolete “Deepgram handles voice. Fireworks processes…” | **PASS** | Not in HTML | Removed |
| Acknowledgment persistence (sign-in flow) | **BLOCKED** | No account session created | Per-account localStorage |

### Security headers

| Check | Result | Observed on `GET /` | Expected |
|-------|--------|-------------------|----------|
| CSP | **PASS** | `default-src 'self'; script-src 'self'; … frame-ancestors 'none'` | Per `vercel.json` |
| X-Frame-Options | **PASS** | `DENY` | DENY |
| Permissions-Policy | **PASS** | `microphone=(self), camera=(), geolocation=()` | Configured |
| HSTS | **PASS** | `max-age=63072000; includeSubDomains; preload` | Present |
| X-Content-Type-Options | **PASS** | `nosniff` | Present |
| Referrer-Policy | **PASS** | `no-referrer` | Present |
| API `GET /api/guest/config` headers | **PASS** | Same security headers (+ `nosniff`, `referrer-policy`; CSP on API response) | Hardened |

---

## Comparison to pre-`aa7b0f9` production

| Item | Before (`a74170e` live) | After (`aa7b0f9` live) |
|------|-------------------------|-------------------------|
| Guest `aiAvailable` | `true` | **`false`** |
| Guest diagnose `useAi: true` | `source: "deepseek"` | **`source: "local"`** |
| `index.html` | 17,221 B, stale footer | **18,226 B**, updated disclosures |
| CSP on HTML | Absent | **Present** |
| Create account UI | Visible on landing | **Logic deployed** to hide when closed (API `registrationOpen: false`) |

---

## Overall production safety assessment

**Assessment: Aligned with `aa7b0f9` safety defaults for anonymous/guest paths.**

Production now matches the committed fail-closed model for **guest external AI** (config + diagnose), **registration API**, and **static/client hardening** (disclosures, headers, client gate symbols). Guest Circuit Lab remains **text-only** without microphone controls in the UI tested.

**Remaining gaps (not failures of deploy):**

1. **Authenticated paths** (`/api/config`, hosted voice 503 vs 401, signed-in footer notice, practice-lesson pre-start UX, privacy ack persistence) were **not** production-tested without a session.
2. **Vercel deployment SHA** not confirmed via dashboard API.
3. **Public catalog** visibility verified via `olympiad.js` (23 ids), not full manual count of lesson cards in browser.
4. Operator must keep **`PIP_*` flags unset** and **`CIRCUIT_LAB_REGISTRATION` closed**; this verification does not inspect Vercel env.

---

## Actions not taken

No code edits, git commits, pushes, deploys, database changes, account creation, or Vercel setting changes during this verification.

---

## Comprehensive Final Production Verification

| Field | Value |
|-------|--------|
| **Audit date/time (Pacific)** | 2026-12-20, ~22:00 |
| **Production URL** | https://pipscioly.vercel.app |
| **Expected commit** | `aa7b0f9bd3fb6000d8c2388882dc1b2481c048db` — *Harden Pip safety, privacy, and production controls* |
| **Methods** | Vercel CLI (read-only `inspect` / `list`), GitHub API (read-only), HTTPS (`curl`), repository inspection, Cursor IDE browser + CDP (DOM, network hook, mobile metrics). |
| **Local test suite (this audit)** | `node --test`: **152/152 pass**; `grading-benchmark.mjs`: **Mismatches: none** |

### Final decision

**READY WITH DOCUMENTED LIMITATIONS**

Production matches the safety-hardened `aa7b0f9` deployment for anonymous students: guest AI/voice off, local guest grading, registration closed, disclosures and headers in place, and all **23 Division B practice events** render correctly in the public catalog with intentional sign-in gates for full lessons. **Signed-in lesson flows, authenticated APIs, privacy-ack persistence, and full interactive practice-lesson UX (choice previews) were not production-tested** (no synthetic production account; registration closed).

### Check inventory (this audit only)

| Status | Count |
|--------|------:|
| **PASS** | 74 |
| **FAIL** | 0 |
| **BLOCKED** | 14 |
| **NOT APPLICABLE** | 2 |

*(Counts are discrete checks performed in this final pass, excluding items already recorded above in the initial post-deploy section.)*

---

### Part 1 — Vercel production deployment

| # | Check | Status | Observed | Expected |
|---|--------|--------|----------|----------|
| 1.1 | Production deployment **Ready** | **PASS** | `dpl_3nEg6ByCY6Px2xxyLkTgocsuGGBs`, `readyState: READY` | Ready |
| 1.2 | **Current** for custom domain | **PASS** | `vercel inspect https://pipscioly.vercel.app` → deployment above | `pipscioly.vercel.app` → current prod |
| 1.3 | Domain assignment | **PASS** | Aliases: `pipscioly.vercel.app`, `sciolyapppsic.vercel.app`, `sciolyapppsic-git-main-aksharabharath.vercel.app` | Custom domain on deployment |
| 1.4 | Commit SHA | **PASS** (corroborated) | Vercel CLI JSON did **not** include `githubCommitSha`. **GitHub** `main` = `aa7b0f9bd3fb6000d8c2388882dc1b2481c048db`, message *Harden Pip safety…*; prod alias `…-git-main-…`; created **2026-12-20 21:53 PST** | `aa7b0f9` |
| 1.5 | Production branch | **PASS** | Alias `sciolyapppsic-git-main-aksharabharath.vercel.app` | `main` |
| 1.6 | No unexpected newer prod | **PASS** | `vercel list scioly_app_psic --prod`: newest = same deployment (~5m at audit) | Latest prod is expected |

**Verification sources:** Vercel CLI 54.20.1; GitHub API `repos/aksharabharath/scioly_app_psic/commits/main`.

---

### Part 2 — Landing page and registration UI (browser)

| # | Check | Status | Evidence |
|---|--------|--------|----------|
| 2.1 | No uncaught JS errors on load | **PASS** | `window` error hooks: **0** errors |
| 2.2 | Essential assets HTTP 200 | **PASS** | `app.js`, `style.css`, `dashboard.css`, `olympiad.js` → **200** |
| 2.3 | Create account hidden when closed | **PASS** | `[data-action="create-account"]`: `hidden: true`, `display: none` |
| 2.4 | Sign-in available | **PASS** | Top **Sign in** + dialog with username/password |
| 2.5 | Closed-registration copy | **PASS** | “New sign-ups are closed on this site — ask a parent, guardian, or coach for help.” |
| 2.6 | Catalog / CTAs work | **PASS** | **Try Circuit Lab (guest)** → `#guest/circuit`; **25** unique lesson cards, **0** duplicates |
| 2.7 | No obsolete provider footer | **PASS** | Footer: “Provider settings load when you sign in.” |
| 2.8 | Desktop layout | **PASS** | Public landing + grouped regions; no horizontal overflow at default width |
| 2.9 | Mobile viewport | **PASS** | CDP mobile metrics: `scrollWidth ≤ innerWidth` (no horizontal overflow at tested width) |

---

### Part 3 — Full Division B catalog (browser)

Production is a **guest-only Vercel host**: all **23** practice events appear in the catalog; only **Series Circuits** (`series`) runs as a guest interactive lab. Other practice lessons open the **sign-in gate** (not a blank screen).

**Extra catalog cards (not counted in the 23):** `series` (guest Circuit Lab), `switches` (sign-in required).

| Event | Lesson ID | Catalog | Display name | Nav | No blank/error | Full lesson content | Assets |
|-------|-----------|---------|--------------|-----|----------------|---------------------|--------|
| Anatomy and Physiology | `anatomy-and-physiology-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** (sign-in) | N/A (gate) |
| Botany | `botany-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Disease Detectives | `disease-detectives-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Heredity | `heredity-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Water Quality | `water-quality-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Dynamic Planet | `dynamic-planet-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Meteorology | `meteorology-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Remote Sensing | `remote-sensing-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Rocks and Minerals | `rocks-and-minerals-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Solar System | `solar-system-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Circuit Lab (parallel practice) | `circuit-lab-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Crime Busters | `crime-busters-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Food Science | `food-science-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Hovercraft | `hovercraft-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Thermodynamics | `thermodynamics-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Boomilever | `boomilever-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Elastic Launched Glider | `elastic-launched-glider-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Roller Coaster | `roller-coaster-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Scrambler | `scrambler-b-0` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Codebusters | `codebusters-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Experimental Design | `experimental-design-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Ping-Pong Parachute | `ping-pong-parachute-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |
| Write It Do It | `write-it-do-it-b` | PASS | PASS | PASS (gate) | PASS | **BLOCKED** | N/A |

**Catalog integrity:** **23/23** events present once each; labels match `public/olympiad.js`; cards marked “Guided Practice · Sign-in Required” except guest **Series circuits**.

---

### Part 4 — Guest / student experience (browser + network hook)

| # | Check | Status | Evidence |
|---|--------|--------|----------|
| 4.1 | Guest navigation | **PASS** | Landing → guest notice → lab UI |
| 4.2 | Predict prompt visible before lab | **PASS** | “Step 1: Predict whether current is higher at A, at B, or the same…” visible after guest notice / before or as session begins |
| 4.3 | Guest session + progression | **PASS** | Guest session **auto-starts** after notice (no separate **Start session** control on guest path); **End guest demo** ends the session; tutor line progresses |
| 4.4 | Local grading | **PASS** | `POST /api/guest/diagnose` → `source: "local"`; UI: “Explanation interpretation used **local rules**.” |
| 4.5 | No external AI from guest path | **PASS** | Fetch hook: only `pipscioly.vercel.app` `/api/guest/diagnose`; body `source: "local"` |
| 4.6 | No mic / voice controls | **PASS** | No microphone buttons in guest lab a11y tree |
| 4.7 | Synthetic answer submit | **PASS** | Harmless text; feedback rendered |
| 4.8 | Console / rejections | **PASS** | **0** hooked errors/rejections during flow |
| 4.9 | Guided practice choice preview (non-circuit) | **NOT APPLICABLE** | Guest host does not open guided practice lessons |
| 4.10 | Full signed-in practice UX | **BLOCKED** | No production test account |

---

### Part 5 — Account and privacy UI (anonymous)

| # | Check | Status | Evidence |
|---|--------|--------|----------|
| 5.1 | Sign-in dialog (no registration) | **PASS** | Username/password only; **Create account** not shown (`display: none`) |
| 5.2 | Privacy sections A–F | **PASS** | Dialog contains A–F including localStorage ack (F) |
| 5.3 | Guest privacy notice | **PASS** | Guest Circuit Lab notice before demo |
| 5.4 | Storage/transmission claims | **PASS** | Default-off AI/voice; guest text-only |
| 5.5 | Signed-in privacy ack persistence | **BLOCKED** | Requires authenticated session |
| 5.6 | Account deletion UI | **BLOCKED** | Requires sign-in |

---

### Part 6 — API and security (HTTPS)

| Endpoint / check | Status | Observed |
|------------------|--------|----------|
| `GET /api/guest/config` `aiAvailable` | **PASS** | `false` |
| Guest diagnose `useAi: true` (valid body + Origin) | **PASS** | `{"classification":"same-path","source":"local"}` |
| `GET /api/account` `registrationOpen` | **PASS** | `false` |
| `POST /api/account/register` (synthetic) | **PASS** | 403-style closed message |
| `GET /api/config` (no session) | **PASS** | **401** (fail closed) |
| `POST /api/transcribe` / `POST /api/speech` (no session) | **PASS** | **403** “must come from this demo” / auth patterns (not provider 200) |
| `POST /api/account/login` (wrong creds) | **PASS** | Generic error; no stack trace |
| Security headers on `/` and `/api/guest/config` | **PASS** | CSP, X-Frame-Options, Permissions-Policy, HSTS, nosniff, referrer-policy |
| Authenticated `/api/config` feature flags | **BLOCKED** | No session |

---

### Part 7 — Accessibility and responsive (browser, limited)

| # | Check | Status | Notes |
|---|--------|--------|-------|
| 7.1 | Accessible names on catalog cards | **PASS** | Event + title on each button |
| 7.2 | Form labels (sign-in) | **PASS** | Username / Password textboxes named |
| 7.3 | Mobile horizontal overflow | **PASS** | Tested via CDP device metrics |
| 7.4 | Full keyboard-focus audit | **BLOCKED** | Not exhaustively tab-tested |
| 7.5 | Automated contrast audit | **BLOCKED** | No contrast tooling run |

No **high-severity** accessibility defects observed in sampled flows.

---

### Part 8 — Repository and submission readiness (read-only)

| # | Check | Status | Evidence |
|---|--------|--------|----------|
| 8.1 | `git status` | **PASS** | On `main`, in sync with `origin/main` at `aa7b0f9`; untracked research/validation + this report |
| 8.2 | HEAD vs `origin/main` | **PASS** | Both `aa7b0f9bd3fb6000d8c2388882dc1b2481c048db` |
| 8.3 | Verification report uncommitted | **PASS** | `docs/safety/POST_DEPLOYMENT_VERIFICATION.md` untracked |
| 8.4 | Secrets tracked in git | **PASS** | No `.env` in repo; only `.env.example`; `.env*` gitignored |
| 8.5 | Uncommitted application code | **PASS** | No modified tracked app files |
| 8.6 | Test suite | **PASS** | 152/152 pass (this audit run) |
| 8.7 | Grading benchmark | **PASS** | No mismatches (this audit run) |
| 8.8 | Vercel env inspection | **NOT APPLICABLE** | Out of scope (read-only; no dashboard env read) |

---

### BLOCKED items (why)

1. **Full interactive content for 23 guided practice lessons** on production without sign-in (by design on guest-only host).
2. **Authenticated `/api/config`** (AI/voice/browser-speech flags).
3. **Privacy acknowledgment persistence** after sign-in.
4. **Account deletion** and signed-in provider footer behavior.
5. **Guided practice “question + choices before Start”** for non-circuit events (requires session).
6. **Vercel env** `PIP_*` / registration flags (not read; must stay fail-closed operationally).
7. **Deep keyboard/contrast** accessibility pass.

### Failures

**None** in this audit (0 FAIL).

### Prioritized remaining work (operational / verification, not deploy blockers)

1. **Before enabling registration or external AI in production:** re-run authenticated API + UI checks with a dedicated non-student test account.
2. **Submission narrative:** document that public URL is **guest Circuit Lab + catalog preview**; full 23-event practice requires existing sign-in.
3. **Optional:** add Vercel deployment SHA to release notes when CLI/dashboard exposes it in your team view.
4. **Optional:** periodic `vercel list --prod` after deploys to confirm no unexpected promotion.

### Audit actions not taken

No application code, configuration, environment, database, Vercel, commit, or push changes. **Only this file** was modified during the comprehensive final pass.