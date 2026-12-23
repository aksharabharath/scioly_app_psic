# PSIC judge-facing safety and privacy overview

**Rubric: Safety (10 points).** Physical risk is low (software-only). Focus is **data handling**, **appropriate feedback**, and **honest limitations**.

## Guest Circuit Lab (public demo)

| Topic | What Pip does |
|-------|----------------|
| Account required? | **No** for Series guest demo |
| Data sent off device? | **Yes** — explanation POST to `/api/guest/diagnose` on the deployment host |
| Written to Pip account-progress DB? | **No** on guest classification path (application code) |
| Voice / mic? | **Off** on audited guest config (2026-12-21) |
| Optional cloud AI? | **Off** on audited guest config (`aiAvailable: false`) |
| Meter values | Computed **in browser** (`calculateCurrent`) |
| Host logging | **Not** claimed zero; Vercel/host may log requests |

## Signed-in / full local server (broader scope)

- Optional Turso/SQLite for progress; passwords hashed; sessions token-hashed.
- Optional Fireworks/Deepgram only when explicit env gates + keys (`lib/privacy-features.mjs`).
- Not part of the standard guest-only deployment story.

## Interaction safeguards

- Classifier returns **`unclear`** when patterns conflict or are insufficient (reduces false definite labels on ambiguous text).
- Guest copy discourages personal information in free-text fields.
- Feedback aims to be explanatory, not shaming (see guest branches in `public/app.js`).

## Not claimed

- COPPA or FERPA compliance
- All data stays on device
- No data collection whatsoever
- Penetration testing or formal security certification

## Deep dives (judges)

| Document | Content |
|----------|---------|
| [`docs/safety/PRIVACY_AND_SAFETY.md`](safety/PRIVACY_AND_SAFETY.md) | User-facing policy narrative |
| [`docs/evidence/validation/privacy_safety_audit.md`](evidence/validation/privacy_safety_audit.md) | Guest path code audit |
| [`docs/evidence/validation/guest_data_flow.md`](evidence/validation/guest_data_flow.md) | Step-by-step guest lifecycle |
| [`docs/evidence/validation/privacy_claims_matrix.md`](evidence/validation/privacy_claims_matrix.md) | Claim status table |
| `docs/psic_submission/assets/fig_14_privacy_data_flow.mmd` | Diagram source (Mermaid; validation evidence commit) |