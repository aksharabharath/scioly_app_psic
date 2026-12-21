# Safety and privacy — executive summary

**Full document:** [PRIVACY_AND_SAFETY.md](../safety/PRIVACY_AND_SAFETY.md)
**Guest deployment:** [VERCEL_GUEST_DEPLOY.md](../process/VERCEL_GUEST_DEPLOY.md)
**Production accounts:** [VERCEL_PRODUCTION_ACCOUNTS.md](../process/VERCEL_PRODUCTION_ACCOUNTS.md)

Concise overview for judges; **not** legal advice and **not** a claim of COPPA, FERPA, or school compliance.

## What Pip is

- **Practice tool** for Science Olympiad Division B preparation — not official scoring, not a replacement for coaches or guardians.
- **AI and speech can be wrong**; learners should verify with adults and official materials.

## Two deployment modes (match in-app Privacy & Safety)

| | **Guest demo path** | **Signed-in (Turso on Vercel or local SQLite)** |
|--|------------------------|-------------------------------------------|
| **Scope** | Series Circuits guest demo without account | Full 23-event catalog, accounts, voice (when configured) |
| **Account DB / progress** | **No** on guest path | Yes (usernames, password hashes, sessions, progress; Turso in production) |
| **Input** | **Text-only** | Text + optional microphone / Deepgram |
| **Meter math** | Pip’s local physics code | Pip’s local physics code |
| **Explanation check** | Local `grading.mjs`; optional Fireworks if keyed | Local rules + optional Fireworks coach/diagnose |
| **Deepgram** | **Not used** | Optional STT/TTS when keyed |

Guest text **can** be sent to Fireworks when the server has `FIREWORKS_API_KEY`; guest mode does **not** mean zero external transmission.

## Data flows (high level)

```
Guest (Vercel):  typed answer → /api/guest/diagnose → local grading (+ optional Fireworks)
Full server:     mic (optional) → Deepgram; answers → diagnose/coach; SQLite ← accounts/progress only
```

## Implemented protections (selected)

| Protection | Where |
|------------|--------|
| In-app **Privacy & Safety** (guest vs full server) | `public/index.html` `#privacy-dialog` |
| **Guest Circuit Lab notice** (guest demo only) | `#test-drive-dialog` |
| Microphone / session acknowledgement gate | `public/privacy-gate.mjs` (full server sessions) |
| Origin / rate limits for public demo | `access.mjs`, `lib/origin.mjs` |
| Password hashing, session tokens | `accounts.mjs` (full server only) |

## What SQLite does not persist (full server)

Per current implementation: answer text, model predictions, transcripts, and voice recordings are **not** written to SQLite (external providers may still process them when enabled).

## Research and interviews

- **Qualitative interview syntheses are not published** in `docs/evidence/` until explicit public-use permission is verified; see [interview_inventory.md](interview_inventory.md).

## Research integrity (public metrics)

Synthetic grading benchmarks in [accuracy_benchmark.md](accuracy_benchmark.md) do **not** represent real-classroom performance.