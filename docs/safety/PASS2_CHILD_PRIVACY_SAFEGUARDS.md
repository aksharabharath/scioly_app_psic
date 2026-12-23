# Pass 2 — child privacy safeguards (technical)

**Not legal advice.** This records engineering controls implemented after the Pass 1 privacy audit. It does **not** certify COPPA, FERPA, or state law compliance.

## Implemented safeguards

| Safeguard | Behavior |
|-----------|----------|
| **Registration fail-closed** | Public HTTPS hosts reject new sign-ups unless `CIRCUIT_LAB_REGISTRATION=open` or a valid `allowlist` with `CIRCUIT_LAB_REGISTRATION_ALLOWLIST`. Turso availability does **not** open registration. |
| **External AI gate** | Fireworks/DeepSeek calls run only when `PIP_EXTERNAL_AI=enabled` **and** `FIREWORKS_API_KEY` is set. Default: **off**. Applies to guest and signed-in routes. |
| **Hosted voice gate** | Deepgram STT/TTS runs only when `PIP_HOSTED_VOICE=enabled` **and** `DEEPGRAM_API_KEY` is set. Default: **off**. Enforced on `/api/transcribe`, `/api/speech`, and `/api/voice` rewrites. |
| **Browser speech gate (Pass 3)** | `SpeechRecognition` in the client runs only when `PIP_BROWSER_SPEECH=enabled` (exposed via `/api/config`). Default: **off**. |
| **Local fallbacks** | Circuit explanation checking uses `grading.mjs` when external AI is off. Guest Series Circuits remains available text-only. |
| **Account deletion** | User rows, sessions, and progress deleted in a DB transaction; privacy ack cleared in browser `localStorage` only after successful server delete. |
| **Disclosures** | In-app Privacy & Safety and safety docs updated to match storage, gates, and limits. |

## Data Pip stores (unchanged schema)

- Usernames, password hashes, session token hashes, lesson completion IDs, circuit progress flags (Turso/SQLite).
- **Not stored:** answer text, transcripts, audio, AI outputs.

## External processing defaults (production)

| Feature | Default | Enable |
|---------|---------|--------|
| Fireworks AI | **Off** | `PIP_EXTERNAL_AI=enabled` + `FIREWORKS_API_KEY` |
| Deepgram voice | **Off** | `PIP_HOSTED_VOICE=enabled` + `DEEPGRAM_API_KEY` |
| New registration (public HTTPS) | **Off** | `CIRCUIT_LAB_REGISTRATION=open` (unrestricted) or `allowlist` + allowlist env (pilot) |

## Browser speech

When hosted transcription is off, the client may still use the browser’s `SpeechRecognition` API. That path does **not** upload audio through Pip’s servers; the **browser/OS vendor** may process audio under their policies. See in-app Privacy & Safety section B.

## Unresolved — requires adult / legal review

- Verifiable parental consent (VPC) before under-13 account creation or third-party processing.
- Parent dashboards, access/export, and consent withdrawal workflows.
- Vendor DPAs and confirmed retention/training terms for Fireworks, Deepgram, Turso, Vercel.
- Whether Pip is “directed to children” or has actual knowledge of users under 13.
- California CAADCA / CPRA applicability and required controls.
- Deletion of data held by external providers or in infrastructure backups.

## Related code

- `lib/privacy-features.mjs` — feature gates
- `access.mjs` — registration policy
- `accounts.mjs` — transactional delete
- `public/privacy-account.mjs` — acknowledgment storage