# Safety and privacy — executive summary

**Full document:** [PRIVACY_AND_SAFETY.md](../safety/PRIVACY_AND_SAFETY.md)
**Guest deployment:** [VERCEL_GUEST_DEPLOY.md](../process/VERCEL_GUEST_DEPLOY.md)
**Production accounts:** [VERCEL_PRODUCTION_ACCOUNTS.md](../process/VERCEL_PRODUCTION_ACCOUNTS.md)
**Pass 2 safeguards:** [PASS2_CHILD_PRIVACY_SAFEGUARDS.md](../safety/PASS2_CHILD_PRIVACY_SAFEGUARDS.md)
**Pass 3 validation:** [PASS3_FINAL_PRIVACY_VALIDATION.md](../safety/PASS3_FINAL_PRIVACY_VALIDATION.md)
**Presidential SI Safety audit:** [SAFETY_SECURITY_AUDIT.md](../safety/SAFETY_SECURITY_AUDIT.md)

Concise overview for judges; **not** legal advice and **not** a claim of COPPA, FERPA, or California compliance.

## What Pip is

- **Practice tool** for Science Olympiad Division B — not official scoring, not a substitute for coaches or guardians.
- **AI and speech can be wrong**; verify with adults and official materials.

## What Pip stores (account database)

| Stored | Not stored |
|--------|------------|
| Username (normalized) | Student answer text |
| Salted password hash | AI classifications |
| Hashed session token | Transcripts |
| Lesson completion IDs | Voice recordings |
| Circuit progress flags | |

Privacy acknowledgement for signed-in users may be in browser **localStorage** per username — **not** parental consent.

## External providers (only when explicitly enabled by operator)

| Provider | Feature | Enable flag |
|----------|---------|-------------|
| **Fireworks / DeepSeek** | Explanation check, coaching | `PIP_EXTERNAL_AI=enabled` + API key |
| **Deepgram** | Hosted transcription & TTS | `PIP_HOSTED_VOICE=enabled` + API key |
| **Browser / device vendor** | `SpeechRecognition` fallback | `PIP_BROWSER_SPEECH=enabled` |

**Defaults (Pass 2–3):** all three flags **off** unless set. API keys alone do **not** turn on processing.

Pip does **not** control provider retention or training. Deleting an account removes Pip’s database rows; **not** provider-held data or backups.

## Registration (child-facing production)

- **New sign-ups:** closed on public HTTPS unless `CIRCUIT_LAB_REGISTRATION=open` (**operator must not leave `open` on unrestricted child-facing production without legal review**).
- **Sign-in:** existing accounts still work.

## Guest vs signed-in

| | **Guest Series Circuits** | **Signed-in** |
|--|---------------------------|---------------|
| Account | No | Yes (Turso on Vercel) |
| Input | **Text only** | Text; voice only if flags enabled |
| Explanation check | Local rules; Fireworks only if `PIP_EXTERNAL_AI=enabled` | Same + full lesson coach APIs |
| Deepgram | Not used | Only if `PIP_HOSTED_VOICE=enabled` |

## Account deletion

Self-service **Delete account** in the account dialog removes user, sessions, and progress in a **database transaction**. Clear limitations on external providers apply.

## Automated test coverage (repo)

`node --test` includes registration gates, AI/voice gates, browser speech policy, guest circuit, catalog (23 events), privacy disclosure regression, auth lifecycle tests, and `security-hardening.test.mjs` (session expiry, logout, body limits, provider gate behavior, Vercel security headers).

**Production Vercel env values and live browser E2E are not verified by tests alone** — operators must confirm dashboard settings after deploy.

## Adult / legal review still required

Verifiable parental consent, vendor agreements, whether the service is directed to children under 13, parent rights workflows, and state privacy laws — **not completed** in engineering passes.

## Research

Qualitative interview materials in `docs/research/` are **out of scope** for this evidence summary. Synthetic grading metrics in [accuracy_benchmark.md](accuracy_benchmark.md) are not real-classroom performance claims.