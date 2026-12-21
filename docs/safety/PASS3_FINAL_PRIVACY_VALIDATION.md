# Pass 3 — final privacy validation record

**Not legal advice.** No COPPA, FERPA, or CAADCA compliance claim.

## Status legend

| Label | Meaning |
|-------|---------|
| **I+T** | Implemented in code and covered by automated tests |
| **I** | Implemented; production/deploy not verified in this pass |
| **External** | Requires legal, vendor, or operator action |

## Safeguards verified (source + tests)

| Safeguard | Status |
|-----------|--------|
| Registration closed on public HTTPS unless `CIRCUIT_LAB_REGISTRATION=open` | **I+T** (`access.mjs`, `privacy-pass2.test.mjs`) |
| Existing account login when registration closed | **I+T** (`privacy-pass2.test.mjs`) |
| External AI gated (`PIP_EXTERNAL_AI=enabled`) — auth + guest | **I+T** (`lib/privacy-features.mjs`, `privacy-pass2.test.mjs`) |
| Hosted Deepgram gated (`PIP_HOSTED_VOICE=enabled`) including `/api/voice` | **I+T** (`lib/authenticated-api.mjs`, `transcribe.mjs`) |
| Browser SpeechRecognition gated (`PIP_BROWSER_SPEECH=enabled`) | **I+T** (`public/voice.js`, `browser-speech.test.mjs`) |
| Transactional account deletion | **I+T** (`accounts.mjs`, `lib/db.mjs`) |
| Privacy ack cleared from `localStorage` after successful delete | **I+T** (`public/account.js`, `privacy-pass2.test.mjs`) |
| Privacy disclosures (gates, localStorage, no VPC claim) | **I+T** (`privacy-disclosure.test.mjs`, `pass3-safeguards-verification.test.mjs`) |
| Guest Series Circuits (23-event catalog tests) | **I+T** (`catalog-lessons.test.mjs`, `guest-vercel.test.mjs`) |

## Production configuration checklist (operator — **manual confirmation required**)

| Variable | Expected on child-facing production | Verified in repo |
|----------|-------------------------------------|------------------|
| `CIRCUIT_LAB_REGISTRATION` | **Unset** or `closed` | **External** — check Vercel dashboard |
| `PIP_EXTERNAL_AI` | **Unset** (off) | **External** |
| `PIP_HOSTED_VOICE` | **Unset** (off) | **External** |
| `PIP_BROWSER_SPEECH` | **Unset** (off) | **External** |
| `FIREWORKS_API_KEY` / `DEEPGRAM_API_KEY` | May exist; gates block use when flags unset | **External** |
| Turso + `CIRCUIT_LAB_HTTPS_ORIGIN` | Set for accounts | **External** |

**Browser / live E2E:** Not run in this pass unless separately recorded.

## Data handling summary

**Stored in Turso/SQLite:** username, password hash, session hash, lesson IDs completed, circuit flags.

**Not stored in Pip DB:** answer text, transcripts, audio, AI outputs.

**External processing (only when explicit flags + keys):** Fireworks (text/context), Deepgram (audio/TTS), browser vendor (SpeechRecognition when `PIP_BROWSER_SPEECH=enabled`).

## Remaining risks

- Accounts created before registration was closed remain.
- Provider and infrastructure retention not controlled by Pip.
- Browser speech could be re-enabled by operator misconfiguration.
- In-memory rate limits on serverless.

## External / legal still required

Verifiable parental consent, vendor DPAs, COPPA directedness analysis, parent access/export, CAADCA/CPRA applicability — see [PASS2_CHILD_PRIVACY_SAFEGUARDS.md](./PASS2_CHILD_PRIVACY_SAFEGUARDS.md).