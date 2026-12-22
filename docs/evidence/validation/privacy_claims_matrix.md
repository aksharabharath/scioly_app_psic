# Privacy and safety claims matrix

**Audit date:** 2026-12-21  
**HEAD:** `d8fc928613f9a7ee1e364284e8d16f48671aa4e3`

Statuses: **Verified** | **Partially verified** | **Not verified** | **Incorrect** | **Not applicable**

| Claim | Status | Evidence | Qualification |
|-------|--------|----------|---------------|
| Guest use does not require an account | **Verified** | `beginGuestCircuitDemo` returns if `signedInUser`; guest CTA starts without login (`app.js`) | Catalog browse also works signed-out |
| Guest access does not create an account or anonymous DB user | **Verified** | `handleGuestDiagnose` only calls `buildDiagnosePayload`; no `accounts` import (`guest-handlers.mjs`) | — |
| Guest does not use an existing account session for diagnose | **Verified** | Guest uses `/api/guest/diagnose`, not `/api/diagnose` (`diagnoseApiPath`); authenticated route requires `requireAuthUser` (`authenticated-api.mjs`) | Signed-in users cannot start guest demo (`signedInUser` guard) |
| Guest explanations are not saved to Pip’s student/account database | **Verified** | No INSERT in diagnose path; `saveProgress` no-ops without `account.username` (`account.js`) | Application DB only; not a claim about Vercel logs |
| Typed explanations are sent to the Pip server | **Verified** | `fetch(diagnoseApiPath(), {method:'POST', body: JSON.stringify({answer,...})})` (`app.js`) | HTTPS to deployment origin |
| Explanation checking uses local classifier when external AI disabled | **Verified** | `buildDiagnosePayload` returns `classifyLocally` unless `useAi && fireworksProcessingAllowed` (`diagnose.mjs`) | Production `POST` returned `source:"local"` (2026-12-21) |
| External AI is disabled on audited production guest config | **Verified** | `GET https://pipscioly.vercel.app/api/guest/config` → `aiAvailable:false` | Env vars not read; inferred from public config endpoint |
| Default code behavior: external AI off without `PIP_EXTERNAL_AI=enabled` | **Verified** | `externalAiProcessingAllowed` defaults false (`privacy-features.mjs`); tests in `guest-vercel.test.mjs`, `privacy-pass2.test.mjs` | API key alone insufficient |
| Guest voice input is unavailable | **Verified** | `applyGuestTextInputMode`: `muted=true`, mic stopped; CSS hides `.voice-controls` (`.guest-text-only`); guest config voice flags false | UI hidden/disabled, not only broken |
| Guest audio is not collected by Pip hosted voice | **Verified** | Guest config sets `transcriptionAvailable`/`ttsAvailable` false; guest path skips `getUserMedia` session start | Browser mic permission not requested on guest auto-start |
| Guest progress is not saved to account | **Verified** | `saveProgress` requires username; guest notice states no account save (`index.html`) | In-memory lesson state only during tab |
| Meter readings computed on-device | **Verified** | `calculateCurrent` in `public/diagram.js`; guest config copy (`app.js` `loadGuestConfig`) | Classification still server-side |
| “All student data stays on the user’s device” | **Incorrect** | Explanations POST to `/api/guest/diagnose` | Should not be used in public copy |
| “Guest deployment does not use the SQLite account database” (privacy §A) | **Partially verified** | Guest **path** does not open DB; production host also exposes `/api/account` with Turso (`GET` 200) | Wording implies whole site has no DB; deployment is **combined** guest + accounts |
| README: Vercel has no sign-in or saved progress | **Partially verified** | `README.md` guest-only bullets vs live `api/account` on pipscioly | README describes guest-only deployment model; production may differ |
| Pip does not collect personal information | **Partially verified** | No PII fields on guest path; UI discourages PII (`index.html`, guest notice) | Free text could contain PII; IP at infrastructure |
| No comprehensive content moderation | **Verified** | Only length + JSON validation; no moderation layer in `buildDiagnosePayload` | — |
| COPPA / FERPA compliant | **Not applicable** | Docs explicitly disclaim (`index.html`, `safety_and_privacy_summary.md`) | No legal certification in repo |
| Guest cannot access other users’ records | **Verified** | Guest API has no user id; account routes require session (`authenticated-api.mjs`) | Standard session checks on account APIs |
| Incorrect answers handled constructively | **Verified** | Client copy for `uses-current`, `near-battery`, `same-path` invites remeasurement (`app.js`) | Subjective safety; code-backed |
| Ambiguous explanations → clarification / unclear | **Verified** | `classification === 'unclear'` branch asks follow-up (`app.js`); local rules abstain on conflict (`grading.mjs`) | — |
| Infrastructure does not retain request data | **Not verified** | No Pip DB write | Vercel/platform logging outside app code |
| Two deployment modes disclosed | **Partially verified** | `index.html` privacy dialog §A vs §B | Live site merges both on one origin |