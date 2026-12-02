# Pip feedback misinformation — reporting and correction plan

**Status:** Process design + minimal client MVP (December 2026).  
**Scope:** Circuit Lab and other Pip tutoring feedback surfaced in the lab UI.

## Purpose

Learners can flag Pip feedback they believe is **scientifically incorrect**, **confusing**, **misleading**, or **based on a misunderstanding** of what they wrote. Reports support correction of rules, copy, and lessons—not surveillance of learners.

## What a report contains (ordinary case)

Each report is limited to **metadata only**:

| Field | Meaning |
|--------|---------|
| **Lesson ID** | e.g. `series`, `switches` |
| **Feedback ID** | Presentation category when present (e.g. `contradictory-equal-and-less`), else `stage:classification`, else `unavailable` |
| **App / version** | `PIP_APP_VERSION` or package default from server config |
| **Reason** | Learner-selected: scientifically incorrect; misunderstood my explanation; confusing or unclear; other |
| **Feedback disposition** | `shown` when Pip’s feedback text was displayed; `not-shown` when delivery failed (not reported from UI today) |
| **Report timestamp** | ISO time when the learner prepared the report (client clock) |

**Not included by default:** full chat, audio, the learner’s explanation, account username, or other personal information.

## Optional excerpt (consent only)

If interpretation used **optional cloud AI** (`source: deepseek`) and a short Pip feedback excerpt could help investigation:

1. The learner sees a **separate, unchecked** consent box.
2. Copy explains that only a **redacted excerpt of Pip’s feedback** (not the learner’s words) may be added to the email draft.
3. If consent is **not** given, only metadata is included.

Excerpts are capped (currently 280 characters), whitespace-normalized, and truncated. There is **no server-side excerpt store** in the MVP.

## Access and retention (planned)

| Topic | Plan | MVP reality |
|--------|------|-------------|
| **Who can read reports** | Designated project reviewer (student developer / coach coordinator) via the configured report mailbox only | No in-app report inbox; reports exist only if the learner sends the prepared email |
| **Public or peer access** | None | No report API or public listing |
| **Deletion deadline** | **90 days** after receipt: delete email/report copies and any permitted excerpts from the reviewer mailbox and local notes | **Not automated**; reviewer follows this guideline manually |
| **Deletion method** | Permanently delete messages and any exported excerpts; do not retain in analytics or logs | Pip servers do **not** store report payloads in the MVP |

## Correction workflow (intended)

1. **Review** — Student developer reads the report metadata (and optional excerpt if consented).
2. **Investigate** — Reproduce in the lesson/stage; inspect `grading.mjs`, `local-diagnose-feedback.mjs`, and presentation rules.
3. **Correct** — Fix copy or classification; keep meter physics in `diagram.js` unless the bug is genuinely computational.
4. **Regression test** — Add a focused test (unit or Playwright) that fails before the fix and passes after.
5. **Notify** — When appropriate, ask a teacher or pilot coordinator to tell affected learners a fix is live (no automated learner notification in MVP).

## What is implemented now (MVP)

- **UI:** “Report this feedback” on the guest Pip feedback block after feedback is shown.
- **Reasons:** Four fixed choices in a dialog.
- **Metadata builder:** Client-side only (`public/feedback-report.mjs`).
- **Delivery:** If `PIP_FEEDBACK_REPORT_EMAIL` is set on the server, config exposes it and the client opens a **mailto draft** with JSON metadata. The learner must **send** the email; Pip does not receive the report until then.
- **If no recipient is configured:** UI states that delivery is **not yet possible**; no false “thank you, we received it” message.
- **No** server POST endpoint, database table, ticket system, automated deletion, or access-control product beyond the operator’s email account.

## What is not implemented (future)

- Secure server-side report ingestion with authentication and encryption at rest.
- Automated retention/deletion jobs.
- In-app status (“under review” / “fixed”).
- Signed-in-only reporting when feedback appears only in captions (guest feedback block is the MVP surface).
- Privacy or legal sign-off as a completed review artifact.

## Operator configuration

Set on the deployment environment (local `server.mjs` or Vercel):

- `PIP_FEEDBACK_REPORT_EMAIL` — valid mailbox for report drafts (optional; if unset, reports cannot be delivered).
- `PIP_APP_VERSION` — optional string exposed as app version in metadata (defaults to `1.0.0`).

Do not commit real student or personal addresses into the repository.