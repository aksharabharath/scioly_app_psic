# Privacy and safety audit — guest mode (Vercel-focused)

**Last updated (git committer date):** 2026-12-21 (Pacific)
**Evidence commit:** `1937c8e338ecad011c16cdd7098082c4a9d2b429`
**Auditor:** Automated code inspection + limited production HTTP checks (no legal review).

## Scope

- Guest Circuit Lab (`testDriveMode`, `/api/guest/*`)
- Classifier pipeline for guest explanations (`lib/diagnose.mjs`, `grading.mjs`)
- Privacy UI (`index.html`, `public/privacy.js`, `public/guest-copy.mjs`)
- Contrast with signed-in routes (`/api/diagnose`, accounts, voice)
- Production spot-check: `https://pipscioly.vercel.app` (config, account probe, guest diagnose)

Out of scope: legal COPPA/FERPA determination, vendor DPA review, classroom studies, private interview files.

## Methodology

1. Trace guest flow in `public/app.js` from CTA through `POST /api/guest/diagnose` and meter render.
2. Confirm server handlers (`lib/guest-handlers.mjs`) do not touch Turso/SQLite.
3. Read feature gates (`lib/privacy-features.mjs`) and deployment docs (`VERCEL_GUEST_DEPLOY.md`).
4. Cross-check tests: `guest-vercel.test.mjs`, `privacy*.test.mjs`, `security-hardening.test.mjs`, `pass3-safeguards-verification.test.mjs`.
5. `curl` production endpoints (no secrets, no student text in reports beyond generic test phrase).

**Tests run:** `npm test` → **170 passed, 0 failed** (2026-12-21).

## Executive findings

### What guest mode does

- Allows Series Circuits **without signing in**.
- Sends each submitted explanation to **`POST /api/guest/diagnose`** on the deployment host (not on-device-only classification).
- Classifies with **`classifyLocally`** when `aiAvailable` is false (current production config).
- Computes **ammeter values in the browser** (`calculateCurrent`).
- Does **not** call `account.saveProgress` successfully without a username.
- Uses **`sessionStorage`** only for guest-notice acknowledgement in the tab.

### What guest mode does not do (application layer)

- Does not create accounts or write explanations to Turso/SQLite.
- Does not invoke Deepgram or guest microphone capture on the standard guest path.
- Does not call Fireworks when `PIP_EXTERNAL_AI` is off (production guest config shows `aiAvailable: false`).

### Documentation gaps (recommendations only — not edited in this task)

| Issue | Suggested correction |
|-------|---------------------|
| README “guest-only Vercel” vs live combined host | Clarify pipscioly may expose `/api/account` + Turso while guest path remains accountless |
| Privacy §A “guest deployment does not use … database” | Qualify: **guest diagnose path** does not use account DB; same origin may serve accounts |
| Any “all data on device” marketing | Remove or replace with: explanations sent for classification; meters local |

## Implemented safeguards (evidence in code)

| Safeguard | Implementation |
|-----------|------------------|
| Explicit guest notice before lab | `#test-drive-dialog` (`index.html`, `privacy.js`) |
| PII discouragement | Guest notice + privacy §E |
| External AI fail-closed | `PIP_EXTERNAL_AI` must be `enabled` + key (`privacy-features.mjs`) |
| Guest voice off | `guestConfigPayload` + `guest-text-only` CSS + `applyGuestTextInputMode` |
| Origin binding on guest POST | `isAllowedLocalOrigin` (`origin.mjs`, `guest-handlers.mjs`) |
| Rate limiting (best-effort) | `allowGuestDiagnose` (`access.mjs`) |
| Answer size cap | 500 characters (`diagnose.mjs`) |
| No account cross-leak in guest API | Separate handler; no session required |
| Constructive / non-grade-focused copy | Guest feedback strings (`app.js`) |
| Unclear → follow-up questions | `classification === 'unclear'` branch |
| CSP / security headers on Vercel | `vercel.json` (also tested in `security-hardening.test.mjs`) |

## Unverified / infrastructure

- **Vercel request logs**, WAF, and analytics (not defined in application code).
- **Whether Fireworks key exists** on production when flag off (config endpoint shows `aiAvailable: false` regardless).
- **Turso region and retention** for signed-in users on the same deployment.
- **Child-safety certification** — none claimed in engineering docs.

## Production verification (2026-12-21)

| Check | Result |
|-------|--------|
| `GET /api/guest/config` | `aiAvailable: false`, voice flags false |
| `POST /api/guest/diagnose` without Origin | `403` “Guest requests must come from this demo.” |
| `POST` with `Origin: https://pipscioly.vercel.app` | `{"classification":"uses-current","source":"local"}` |
| `GET /api/account` | `200`, `username: null`, `registrationOpen: false` |

**Interpretation:** Guest classification is **local** on production at audit time. Host is **not** guest-only (accounts API present); registration closed.

## Serious issues

**None identified** at application-layer for “guest explanation written to account database” or “guest forced to create account.”

**Residual risk (document, not code bug):** Student free text transits the server and may appear in hosting logs; optional AI could send text to Fireworks if operator enables flags.

## Related artifacts

- [guest_data_flow.md](guest_data_flow.md)
- [privacy_claims_matrix.md](privacy_claims_matrix.md)
- [../safety_and_privacy_summary.md](../safety_and_privacy_summary.md)
- [../../process/VERCEL_GUEST_DEPLOY.md](../../process/VERCEL_GUEST_DEPLOY.md)