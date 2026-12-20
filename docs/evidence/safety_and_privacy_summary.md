# Safety and privacy — executive summary

**Full document:** [PRIVACY_AND_SAFETY.md](../safety/PRIVACY_AND_SAFETY.md)  
**Guest deployment:** [VERCEL_GUEST_DEPLOY.md](../process/VERCEL_GUEST_DEPLOY.md)

Concise overview for judges; **not** legal advice and **not** a claim of COPPA, FERPA, or school compliance.

## What Pip is

- **Practice tool** for Science Olympiad Division B preparation — not official scoring, not a replacement for coaches or guardians.
- **AI and speech can be wrong**; learners should verify with adults and official materials.

## Data flows (high level)

```
Browser → optional microphone → Deepgram transcribe (signed-in server)
       → lesson answers → local classifiers + optional Fireworks (coach/diagnose)
       → SQLite (accounts, sessions, progress) on full local server only
```

## Guest vs authenticated

| Capability | Guest (incl. Vercel demo) | Signed-in (local `server.mjs`) |
|------------|---------------------------|--------------------------------|
| Circuit Lab UI | Yes | Yes |
| Local `grading.mjs` diagnose | Yes (`/api/guest/diagnose`) | Yes (`/api/diagnose`) |
| SQLite accounts & saved progress | **No** | Yes |
| `/api/coach`, explore, transcribe, TTS | **No** on Vercel guest deploy | Yes (with API keys) |

Vercel hosts **static assets + guest APIs only**; no student database on that deployment path.

## Implemented protections (selected)

| Protection | Where |
|------------|--------|
| In-app **Privacy & Safety** disclosure | `public/index.html` |
| Microphone / session acknowledgement gate | `public/privacy-gate.mjs` |
| Origin / rate limits for public demo | `access.mjs`, `lib/origin.mjs` |
| Password hashing, session tokens | `accounts.mjs` |

## External services (when enabled)

| Provider | Use |
|----------|-----|
| **Fireworks** (optional) | Coach / some classification |
| **Deepgram** (optional) | Speech on full server |

## Research and interviews

- **Qualitative interview syntheses are not published** in `docs/evidence/` until explicit public-use permission is verified; see [interview_inventory.md](interview_inventory.md).
- Consent artifacts and raw transcripts stay **out of band** (not in this public package).

## Research integrity (public metrics)

Synthetic grading benchmarks in [accuracy_benchmark.md](accuracy_benchmark.md) do **not** represent real-classroom performance.
