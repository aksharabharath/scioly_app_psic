# Presidential SI Challenge — Safety & Security Audit (2027 Standard Track)

**Criterion:** “The team includes measures to address users’ physical and emotional safety as well as data security.” (**10 points**)

This document is **engineering evidence** for judges. It does **not** claim COPPA, FERPA, CAADCA, CPRA, or vendor compliance. It distinguishes verified implementation (`I+T` = implemented and covered by automated tests in this repo) from operator, vendor, and legal work still required (`External`).

**Related:** [PRIVACY_AND_SAFETY.md](./PRIVACY_AND_SAFETY.md) · [PASS2_CHILD_PRIVACY_SAFEGUARDS.md](./PASS2_CHILD_PRIVACY_SAFEGUARDS.md) · [PASS3_FINAL_PRIVACY_VALIDATION.md](./PASS3_FINAL_PRIVACY_VALIDATION.md) · [../evidence/safety_and_privacy_summary.md](../evidence/safety_and_privacy_summary.md)

---

## 1. Audit matrix (representative findings)

| # | Finding | Location | Risk / student impact | Type | Remediation | Testable |
|---|---------|----------|-------------------------|------|-------------|----------|
| A1 | External AI/voice fail-closed by explicit env flags | `lib/privacy-features.mjs`, handlers | Under-13 data sent to vendors when off | Code | Pass 2/3 gates (default off) | **I+T** |
| A2 | Browser `SpeechRecognition` gated server-side config | `public/voice.js`, `/api/config` | Vendor processes audio without disclosure | Code | `PIP_BROWSER_SPEECH=enabled` required | **I+T** |
| A3 | Public registration closed unless operator opens | `access.mjs` | Stranger account creation | Config+code | Default closed on public HTTPS | **I+T** |
| A4 | Passwords stored as scrypt hashes only | `accounts.mjs` | Credential theft from DB | Code | scrypt + random salt | **I+T** |
| A5 | Session tokens hashed in DB; HttpOnly cookie | `accounts.mjs` | Session hijack | Code | SHA-256(token), Secure/SameSite | **I+T** |
| A6 | Account deletion transactional | `accounts.mjs`, `lib/db.mjs` | Orphan PII after delete | Code | DB transaction | **I+T** |
| A7 | No answer/transcript persistence in DB | schema + handlers | Long-term retention of child speech/text | Code | By design | **I+T** (schema/docs) |
| A8 | Student answers length-limited (500 chars) | `lib/diagnose.mjs`, coach | Oversized/abusive payloads | Code | Validation | **I+T** |
| A9 | Model display text stripped of HTML tags | `cleanDisplayText` | XSS if rendered as HTML | Code | Tag strip + `textContent` in UI | **I+T** |
| A10 | CSRF mitigated: SameSite=Strict + Origin checks | `accounts.mjs`, `lib/account-route.mjs`, APIs | Cross-site account actions | Code | Origin guard on state-changing routes | Partial **I+T** |
| A11 | Security headers (CSP, frame deny) local + Vercel | `server.mjs`, `vercel.json` | Clickjacking, XSS | Infra | Headers deployed | **I+T** (vercel.json) |
| A12 | Rate limits per instance (login, guest, providers) | `access.mjs` | Abuse / cost | Code | Best-effort in-memory | **I+T** (unit); **External** global on serverless |
| A13 | No verifiable parental consent (VPC) | Product | Regulatory / trust | Legal | Adult review required | N/A |
| A14 | No vendor DPAs / retention proof | Fireworks, Deepgram, Vercel, Turso | Data held off-device | Vendor | Contracts + docs | **External** |
| A15 | Infrastructure logs may retain IPs/URLs | Vercel, Turso | Metadata exposure | Infra | Operator retention policy | **External** |
| A16 | Practice lessons hid question until Start session | `drawPractice` | Confusion, not privacy | Code | Fixed — question visible pre-session | **I+T** |
| A17 | Footer implied Deepgram/Fireworks when disabled | `index.html`, `loadConfig` | Misleading safety picture | Code | `provider-notice.mjs` | **I+T** |
| A18 | Privacy acknowledgment per browser account | `privacy-account.mjs` | Repeat nag / false “consent” | Code | localStorage + sync | **I+T** |
| A19 | AI can be wrong; no medical/emergency advice | disclosures, coach prompts | Emotional / physical harm from bad advice | Content | Disclosures + authored fallbacks | Partial docs |
| A20 | Guest Series Circuits works without accounts/AI | guest handlers | Loss of access | Code | Local grading path | **I+T** |

---

## 2. Implemented safeguards (engineering)

| Area | Behavior |
|------|----------|
| **Registration** | Closed on public HTTPS unless `CIRCUIT_LAB_REGISTRATION=open`. Child-friendly 403 when closed. |
| **Authentication** | scrypt password hashes; random session token; only `SHA-256(token)` in DB; 30-day TTL; expired sessions rejected. |
| **Authorization** | Progress and coach/diagnose/voice routes tied to session user id; no `userId` in client progress body. |
| **External AI** | `fireworksProcessingAllowed` requires `PIP_EXTERNAL_AI=enabled` **and** API key. Guest + signed-in. |
| **Hosted voice** | `deepgramProcessingAllowed` requires `PIP_HOSTED_VOICE=enabled` **and** key; `/api/voice` rewrites share handlers. |
| **Browser speech** | Client gate from `/api/config`; no `Recognition.start()` when disabled. |
| **Data minimization** | Registration: username + password only. No email, age, or school in schema. |
| **Deletion** | Transaction removes user, sessions, progress, lesson rows; clears per-browser privacy ack for that username. |
| **Browser security** | CSP on local server and Vercel; exploration uses `textContent`/SVG allowlists; practice MC uses buttons not raw HTML for student text. |
| **Student task clarity** | Practice lessons show question + choice preview before Start session. |
| **Emotional / educational safety** | Privacy dialog: AI can be wrong, verify with coaches; not medical advice; non-identifying usernames. Coach falls back to authored explanations when AI off. |

---

## 3. Tests and results (this pass)

Run in repo (not production):

| Command | Purpose |
|---------|---------|
| `git diff --check` | Whitespace |
| `node --test` | Full suite including `security-hardening.test.mjs`, `privacy-pass2.test.mjs`, `pass3-safeguards-verification.test.mjs`, `production-auth.test.mjs`, `browser-speech.test.mjs`, `privacy-account-ux.test.mjs`, `practice-lesson-ui.test.mjs`, `catalog-lessons.test.mjs` (23 events) |
| `grading-benchmark.mjs` | Local classifier |
| `grading-holdout-benchmark.mjs` | Held-out classifier |

**Not run in this pass:** Live production browser E2E, Vercel dashboard env inspection, penetration test, vendor SOC review.

---

## 4. Production configuration checklist (manual — **External**)

Child-facing production defaults (operator confirms in Vercel):

| Variable | Expected |
|----------|----------|
| `CIRCUIT_LAB_REGISTRATION` | Unset or `closed` |
| `PIP_EXTERNAL_AI` | Unset |
| `PIP_HOSTED_VOICE` | Unset |
| `PIP_BROWSER_SPEECH` | Unset |
| `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` | Set if accounts enabled |
| `CIRCUIT_LAB_HTTPS_ORIGIN` | Production URL |

Enable flags only after adult/legal and vendor review.

---

## 5. Vendor and legal dependencies (**External**)

- Verifiable parental consent and parent dashboards.
- Fireworks / Deepgram data processing agreements and published retention.
- COPPA “directed to children” determination and school/team permission workflows.
- California minor privacy (CAADCA/CPRA) where applicable.
- Vercel/Turso backup and access logging retention.

Engineering does **not** enable unrestricted child self-registration by default.

---

## 6. Rubric traceability

| Rubric expectation | Pip safeguard | Code / doc location | Test / evidence | Remaining limitation |
|--------------------|---------------|---------------------|-----------------|----------------------|
| Physical safety (appropriate content) | No medical/emergency tutoring; science disclaimers | `public/index.html`, coach prompts | Privacy disclosure tests | AI can still err when enabled |
| Emotional safety | Constructive fallbacks; “AI can be wrong”; tutorial offers | `coach-handlers.mjs`, guest copy | `coach-practice.test.mjs`, grading benchmarks | No clinical moderation layer |
| Data security | Hash passwords; hash sessions; TLS on production | `accounts.mjs` | `security-hardening.test.mjs`, `production-auth.test.mjs` | Host logs out of Pip’s control |
| Minimize child data | Username only; no answer DB persistence | `lib/schema.mjs`, handlers | Schema + pass2 tests | Provider processing when flags on |
| Control third parties | Explicit opt-in flags | `lib/privacy-features.mjs` | `privacy-pass2.test.mjs`, `security-hardening.test.mjs` | Vendor behavior unverified |
| Safe defaults | Registration + AI/voice off | `access.mjs`, gates | `access.test.mjs` | Operator misconfiguration |
| User understanding | Privacy dialog + per-account ack | `public/privacy.js`, `index.html` | `privacy-disclosure.test.mjs`, `privacy-account-ux.test.mjs` | Not legal consent |
| Account lifecycle | Sign-in, delete, session expiry | `accounts.mjs` | `production-auth.test.mjs`, `security-hardening.test.mjs` | Backups/logs remain |
| Secure delivery | CSP, frame deny, nosniff | `server.mjs`, `vercel.json` | `security-hardening.test.mjs` | CSP allows inline styles |
| Continued learning without cloud AI | Local grading + authored lessons | `grading.mjs`, `olympiad.js` | Grading benchmarks, guest tests | Coach hints reduced when AI off |

---

## 7. Issues that could still cost Safety points

| Gap | Why it matters |
|-----|----------------|
| No VPC / parent portal | Rubric asks for measures; legal child privacy often expects verifiable consent for under-13 |
| Unverified production env | Code defaults are safe; mis-set `CIRCUIT_LAB_REGISTRATION=open` on public site undermines controls |
| Serverless rate limits | Per-instance counters reset on cold start — abuse bounded but not global |
| Provider retention | Account delete does not purge Fireworks/Deepgram/Vercel logs |
| No independent security assessment | Automated tests ≠ penetration test |
| AI enabled in production | Any enabled flag reintroduces third-party processing risk |

---

## 8. Work classification

1. **Engineering completed (this repo):** Gates, auth, deletion, disclosures, headers, lesson UX, regression tests, evidence docs.
2. **Production settings requiring manual confirmation:** Vercel env table above.
3. **Vendor documentation required:** DPAs, retention, subprocessors for Fireworks, Deepgram, Vercel, Turso.
4. **Adult/legal decisions outstanding:** VPC, directedness, registration policy on child-facing URLs, CA privacy.