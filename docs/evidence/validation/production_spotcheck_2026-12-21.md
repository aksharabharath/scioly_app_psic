# Production spotcheck — guest Series Circuits (Vercel)

**Spotcheck date:** 2026-12-21 (Pacific). **HTTP checks:** 2026-12-21 ~20:41 PST (`Date` header: Tue, 22 Dec 2026 04:41:29 GMT).
**Production URL:** https://pipscioly.vercel.app
**Verifier:** Documentation pass (HTTP + in-browser guest flow).
**Scope:** Limited spotcheck of the **public guest Series Circuits** path—not full production QA, security audit, accessibility review, or learning evaluation.

**Repository publication:** This file is **tracked** on public `origin/main` since Batch A commit **`007115b`** (2026-12-22 committer date); Batch A.1 clarification **`75fa8e1`**. Current public documentation tip **`1e7a035`**—**not** evidence of production deploy SHA; spotcheck observations below unchanged from **2026-12-21**.

## A. Verification metadata

| Field | Value |
|-------|--------|
| **Deployed Git SHA** | **Not independently verified** |
| **How SHA was sought** | Response headers from `GET /api/guest/config` included `server: Vercel` and `x-vercel-id` only—**no** commit SHA, deployment label, or build metadata in headers or JSON. Vercel dashboard/API was **not** used in this spotcheck. |
| **Local repository HEAD at documentation time** | `1937c8e338ecad011c16cdd7098082c4a9d2b429` — **not** equated to production deploy. |

## B. Guest configuration

**Method:** `GET https://pipscioly.vercel.app/api/guest/config` (2026-12-21 ~20:41 PST).

```json
{
  "lessonId": "series",
  "mode": "guest-circuit",
  "aiAvailable": false,
  "transcriptionAvailable": false,
  "ttsAvailable": false,
  "browserSpeechRecognitionAvailable": false
}
```

| Question | Observed |
|----------|----------|
| Guest `aiAvailable` | **`false`** |
| Guest classification path | **`local` rules** when AI off (confirmed below) |
| Guest voice **input** (STT / mic) | **Not offered** — config flags false; guest lab uses `guest-text-only` (no mic control in live UI) |
| Guest voice **output** (TTS) | **Not offered** — `ttsAvailable: false` on guest config |
| External AI required for tested guest diagnose | **No** — `source: "local"` on successful diagnose |

**Note:** Signed-in accounts on the same host may support voice when operators enable hosted voice; this spotcheck did **not** test signed-in voice features.

## C. Functional spotcheck (one guest diagnosis)

**Method:** Live browser session at `https://pipscioly.vercel.app/#guest/circuit` after acknowledging the guest notice; same explanation string as the project’s screenshot script uses for regression.

| Field | Recorded value |
|-------|----------------|
| **Investigation** | **Series Circuits** guest demo (`lessonId: series`) |
| **Stage (before send)** | `predict` — title “Where is the current higher?”; meters **not** shown pre-send |
| **Explanation entered** | `A, because the resistor uses up some current.` |
| **API response** | `POST /api/guest/diagnose` with `Origin: https://pipscioly.vercel.app` → `{"classification":"uses-current","source":"local"}` |
| **Pip feedback (UI)** | “You predicted less current after the resistor. Let’s measure it on both sides. Both meters agree.” |
| **Interpretation line (UI)** | “Explanation interpretation used local rules. Ampere readings are calculated by Pip’s code.” |
| **Stage after feedback** | “Compare both sides” |
| **Meter readings (UI)** | **0.20 A** at both probes; caption “Calculated loop current: 0.20 A (both meters)” |
| **Physics check** | For default guest series layout (6 V, 10 Ω + 20 Ω), ideal series \(I = 6/30 = 0.20\) A — **matches** displayed readings |

## D. Screenshot consistency (submission assets)

**Compared:** Live production UI (this session) against requirements in `docs/psic_submission/screenshot_capture_guide.md` and the intended capture flow (S3–S7: guest notice → predict → feedback → 0.20 A meters). Existing PNGs under `docs/psic_submission/assets/screenshots/` were **not** re-opened pixel-by-pixel in this pass; comparison is **functional/structural** against the guide and live DOM.

| Screen / state | Match to guide? | Notes |
|----------------|-----------------|-------|
| Guest notice before lab | **Consistent** | “Continue guest demo” dialog; Series without account |
| Predict (no meters) | **Consistent** | “Where is the current higher?”; explanation textbox; `guest-text-only` |
| After uses-current explanation | **Consistent** | Compare stage; local-rules interpretation line; targeted feedback string |
| Meters at 0.20 A | **Consistent** | Both meters **0.20 A** on production |
| Landing / sign-in | **Consistent** with prior audits | **Sign in** visible on combined host (not guest-only URL) |

**Recapture recommendation:** **Optional** before final PDF/video if deploy SHA changes or if pixel-level drift matters; no blocking functional mismatch observed in this spotcheck.

## E. Scope and limitations

This record is a **limited** production spotcheck. It does **not** establish:

- Which git commit Vercel deployed
- Comprehensive regression across all catalog lessons (guest interactive = **Series only**)
- Student learning gains, retention, or transfer
- COPPA/FERPA compliance
- Hosting log retention, WAF, or third-party provider data practices

**Related evidence:** [privacy_safety_audit.md](privacy_safety_audit.md) (2026-12-21), [guest_data_flow.md](guest_data_flow.md), [claims_and_evidence.md](../claims_and_evidence.md) (E-PROD-01/02).