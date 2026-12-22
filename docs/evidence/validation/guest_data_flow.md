# Guest Circuit Lab — data flow (code-grounded)

**Audit date:** 2026-12-21  
**HEAD:** `d8fc928613f9a7ee1e364284e8d16f48671aa4e3`  
**Scope:** Public guest path for Series Circuits (`lessonId: series`, `testDriveMode` in `public/app.js`).

This traces **implementation behavior**, not legal compliance.

## Flowchart

```mermaid
flowchart TD
  A[Browser loads static UI from CDN/Vercel] --> B{User clicks Try Circuit Lab guest}
  B --> C[test-drive-dialog acknowledgement]
  C -->|sessionStorage pip.guestCircuit.noticeAck| D[beginGuestCircuitDemo]
  C -->|Close / cancel| Z[No session; hash cleared]
  D --> E[GET /api/guest/config]
  E --> F[startGuestSessionBody: predict stage]
  F --> G[Student types explanation in textarea]
  G --> H[POST /api/guest/diagnose JSON]
  H --> I[buildDiagnosePayload + classifyLocally]
  I -->|PIP_EXTERNAL_AI enabled + useAi true| J[Optional Fireworks API]
  I -->|default| K[source: local JSON response]
  J --> K
  K --> L[Client feedback + stage advance]
  L --> M[calculateCurrent in browser / renderDiagram]
  M --> N{End guest demo}
  N --> O[Teardown: no account saveProgress]
```

## Step-by-step

| Step | What happens | Data | Storage | Code |
|------|----------------|------|---------|------|
| 1. Page load | Static HTML/JS/CSS; account bootstrap may `GET /api/account` | None required for guest | None in Pip DB for guest | `public/account.js` `probeAccountApi` |
| 2. Guest CTA | `beginGuestCircuitDemo` blocked if `signedInUser` | — | — | `app.js` |
| 3. Notice | Modal `#test-drive-dialog`; Continue sets tab ack | Flag `pip.guestCircuit.noticeAck` | `sessionStorage` only | `privacy.js`, `guest-demo.mjs` |
| 4. Config | `loadGuestConfig` → `GET /api/guest/config` | None | None | `guest-handlers.mjs` `guestConfigPayload` |
| 5. Session start | In-memory `testDriveMode=true`; no mic | — | No server session cookie for guest | `startGuestSessionBody`, `applyGuestTextInputMode` |
| 6. Input | Textarea; max effective 500 chars (server enforced) | Explanation text in browser memory | Not persisted locally beyond tab | `lib/diagnose.mjs` |
| 7. Submit | `POST /api/guest/diagnose` with `{answer, stage, useAi, circuit}` | **Transmitted to Pip server** (HTTPS) | **Not written to Turso/SQLite** in handler | `app.js` `diagnoseApiPath`, `handleGuestDiagnose` |
| 8. Classify | `classifyLocally` unless `useAi && fireworksProcessingAllowed` | Processed in serverless function memory | No app-level persistence | `grading.mjs`, `diagnose.mjs` |
| 9. Feedback | Client strings from `app.js` using `classification` | Classification label returned | Display only | `app.js` submit handler |
| 10. Meters | `calculateCurrent` / `renderDiagram` | Circuit numbers from client state | Browser only | `diagram.js` |
| 11. Progress | `account.saveProgress` calls guarded by `account.username` | **No-op for guest** | None | `account.js` |
| 12. Exit | `endGuestDemo` / history back | Clears guest UI state | May clear sessionStorage ack if configured | `app.js` |

## POST body (guest diagnose)

Typical payload from `public/app.js`:

- `answer` — student explanation (string, ≤500 chars)
- `stage` — `predict` | `transfer` | `open` | `explore` (explore used during compare exploration)
- `useAi` — boolean from `aiAvailable` (from guest config)
- `circuit` — `{voltage, first, second, probeB?}` scene snapshot

## External services

| Service | Guest path when flags off (default) | When enabled |
|---------|-------------------------------------|--------------|
| **Fireworks/DeepSeek** | Not called if `PIP_EXTERNAL_AI` ≠ `enabled` or client `useAi: false` | `classifyWithDeepSeek` sends JSON with answer + circuit |
| **Deepgram** | `guestConfigPayload` forces `transcriptionAvailable: false`, `ttsAvailable: false` | N/A for guest APIs |
| **Browser Speech** | `browserSpeechRecognitionAvailable: false` from guest config; UI hidden via `guest-text-only` | Would require full `/api/config` + signed-in path |
| **Turso/libSQL** | Guest handlers do not import account DB | Same deployment may serve `/api/account` for signed-in users |

## Authorization

- `createOriginGuard` — host must match allowlist (`CIRCUIT_LAB_HTTPS_ORIGIN`, `VERCEL_URL`, …).
- `isAllowedLocalOrigin` — `Origin` header must match site (public demo); blocks drive-by POST from other sites.
- Rate limits — in-memory per instance (`access.mjs` `allowGuestDiagnose`).

## Infrastructure (not fully verifiable from repo)

- **Vercel** may log HTTP requests (URLs, IPs, timestamps) at the platform layer.
- **Serverless** execution may retain request bodies ephemerally in memory; Pip code does not append them to a database.
- **No Supabase** in this repository; accounts use **Turso/libSQL** when configured.

## Deployment note (pipscioly.vercel.app, 2026-12-21)

Runtime checks observed:

- `GET /api/guest/config` → `aiAvailable: false`, voice flags false.
- `POST /api/guest/diagnose` with site `Origin` → `source: "local"`.
- `GET /api/account` → `200` with `username: null`, `registrationOpen: false` (combined guest + account host, not guest-only).