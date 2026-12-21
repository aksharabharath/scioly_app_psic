# Testing and iteration — Science Olympiad Lab (Pip)

This document summarizes **testing evidenced in the repository**: automated Node.js tests, synthetic grading benchmarks, and documentation. It distinguishes that work from **real student or coach user testing**, which is not recorded in git.

**How to reproduce automated checks** (from project practice):

```sh
node --test access.test.mjs exploration.test.mjs privacy.test.mjs grading.test.mjs
node grading-benchmark.mjs
node grading-holdout-benchmark.mjs
node --check server.mjs grading.mjs
```

No npm test script is defined; tests use Node’s built-in `node:test` runner. **No Fireworks or Deepgram calls** are required for the commands above.

---

## 1. Automated unit / integration tests (in repo)

| File | Tests (count) | What it covers | Evidence |
|------|---------------|----------------|----------|
| `access.test.mjs` | 3 | `resolveRegistrationOpen()`; public-demo rate limits; SQLite account register/login/logout with `:memory:` DB | Introduced `68d54e0`; registration tests extended `8a29cad` |
| `privacy.test.mjs` | 3 | Concurrent privacy acknowledgement promises; close/reset behavior on `createPrivacyGate()` | `public/privacy-gate.mjs` |
| `exploration.test.mjs` | 4 | Exploration context window; diagram geometry bounds; tree airway vs literal tree; curved path parsing | Commit `2268873` (2026-09-21) |
| `grading.test.mjs` | 13 | Stage allowlists; negation/conflict; open-stage rules; false-positive regressions; **all 44 dev cases match expected** | `3e73bba`, `ffcd051` (2026-12-17) |
| `session-start.test.mjs` | 8 | Session startup lock: concurrency, release, stale attempt, privacy-pending, error cleanup | `public/session-start-gate.mjs` |
| `practice-grading.test.mjs` | 12 | `pickAnswer`, negation/hedge ambiguity, `resolveCoachChoice`, `interpretCoachGradingPayload` | `public/practice-grading.mjs` |
| `coach-practice.test.mjs` | 6 | Coach grading branch (mocked JSON): questions, malformed/out-of-range, authority split | same + `coachPractice` pattern |

**Total automated tests:** 49 (sum of above).

**Not covered by automated tests in repo:**

- Full HTTP server e2e (no supertest/playwright in tree).
- Fireworks/DeepSeek live tutoring, exploration visuals, or diagnose replies (would consume API credits; not run in CI).
- Deepgram audio paths.
- Browser-only flows (mic permission, Replay, dashboard UX).
- Off-topic or unusual student inputs (e.g., tangents during a lesson)—no automated suite; author discusses manual edge-case testing in [LEARNING_REFLECTION.md](LEARNING_REFLECTION.md) without logged results in git.

**Manual testing:** Described qualitatively in [LEARNING_REFLECTION.md](LEARNING_REFLECTION.md) (interviews + hands-on sessions). Formal manual test logs, screenshots, or PSIC demo checklist — **[not in repository]**.

---

## 2. Privacy and access iteration

**Documented changes (commit `8a29cad`, 2026-12-17):**

- In-app disclosure + per-tab acknowledgement (`public/privacy.js`).
- Public demo registration closed by default (`access.mjs` + `server.mjs`).
- `docs/safety/PRIVACY_AND_SAFETY.md`.

**Tests:** `access.test.mjs`, `privacy.test.mjs`.

**Session startup concurrency:** `public/session-start-gate.mjs` + `session-start.test.mjs`; `startSession()` acquires the lock before `requestPrivacyAcknowledgement()`.

---

## 3. Diagram / exploration validation

**Module:** `exploration.mjs`  
**Tests:** `exploration.test.mjs`

Validates:

- Bounded follow-up history for coach/explore requests.
- Rejection of invalid node geometry / edges in visual specs.
- Special-case tree diagrams (airway analogy).
- Numeric curve preservation rules.

This is **orthogonal** to Circuit Lab misconception labels in `grading.mjs`.

---

## 4. Grading validation — development benchmark (44 cases)

**Artifacts:** `grading-benchmark-cases.mjs`, `grading-benchmark.mjs`, `grading.mjs`, `docs/validation/GRADING_BENCHMARK.md`

**Nature:** Developer-written **synthetic** answers; **not** real student responses.

**Timeline:**

1. Classifier extracted to `grading.mjs` (`3e73bba`).
2. **Pre-improvement baseline:** **84.1%** (37/44 correct), **2** false positives when expected `unclear` (P14, P15 near-battery position-only cases). Documented in `GRADING_BENCHMARK.md`.
3. Rule improvements (`ffcd051`): **100%** (**44/44**) on the **same synthetic 44 cases**.

**Important:** 100% on the development suite reflects tuning against those examples; it is **not** independent validation.

**`grading.test.mjs`** asserts every development case’s `expected` label matches `classifyLocally()` after improvements.

---

## 5. Grading validation — held-out benchmark (16 cases)

**Artifacts:** `grading-holdout-cases.mjs`, `grading-holdout-benchmark.mjs`

**Purpose:** Fresh synthetic phrasing **not** copied from the 44-case suite; classifier **not** tuned to force 100% on this set (per `ffcd051` / `GRADING_BENCHMARK.md`).

**Documented results:**

| Metric | Value |
|--------|-------|
| Accuracy | **62.5%** (**10/16**) |
| Abstention rate (predicted `unclear`) | 87.5% |
| False positives (expected `unclear`, got label) | **0** |
| False negatives (expected label, got `unclear`) | **6** (H03, H04, H07, H10, H11, H16) |

**Interpretation (factual):**

- Classifier remains **conservative** on unfamiliar paraphrases (many abstentions).
- **Near-battery** explicit cases (H05, H09) matched on held-out.
- **Position-only** hold-out cases (H01, H02) correctly abstained.

**Does not measure:** DeepSeek accuracy, classroom learning, or interview research validity.

---

## 6. Classifier improvements (evidence summary)

**File:** `grading.mjs` (changes in `ffcd051` vs `3e73bba`)

| Area | Improvement intent | Dev benchmark | Held-out |
|------|-------------------|---------------|----------|
| Near-battery | Require current-strength or causal `because/since` proximity; drop position-only | P14/P15 fixed | H01/H02 pass |
| Uses-current | Paraphrase patterns (`electricity gets used up`, `current is lower on other side`, etc.) | P17,P20 fixed | H04 still FN |
| Same-path | `meters match`, `stays identical`, `current is the same` | P19,T10 fixed | H03,H07,H16 FN |
| Open circuit | `stops flowing`, `path is broken` | O05 fixed | H10,H11 FN |

**Remaining limitations (supported by held-out):**

- Informal vocabulary (`gauges agree`, `charge gets used`, `flow ceases`, `electrons flow`) often maps to `unclear`.
- Division B **multiple-choice** path: `practice-grading.test.mjs`, `coach-practice.test.mjs` (no full HTTP e2e).
- Production may use DeepSeek labels when `useAi` is true regardless of local abstention.

---

## 7. Real student / coach testing

| Type | Status in repository |
|------|----------------------|
| Automated synthetic grading | Documented above |
| PSIC interview records | `docs/research/interviews/evidence/` — **2 retained**; analysis in `docs/research/findings/` (see [interview_record_index.md](../evidence/interview_record_index.md)) |
| Manual edge-case / off-topic behavior (live AI) | Discussed in [LEARNING_REFLECTION.md](LEARNING_REFLECTION.md); **not** benchmarked in git |
| Classroom or team user study | **Not conducted** — no study data in repository |
| Coach review of Pip lessons | **Not documented** as a formal review session in repository |

Do **not** claim measured learning gains without study data.

---

## 8. Suggested iteration loop (for team use)

1. Run `node grading-holdout-benchmark.mjs` before changing `grading.mjs`.
2. Change rules; run `node --test grading.test.mjs` and development benchmark.
3. Re-run held-out; **do not** add hold-out cases to the tuning set.
4. Update metrics section in `docs/validation/GRADING_BENCHMARK.md` with dates.

---

## Revision history

| Date | Change |
|------|--------|
| 2026-12-17 | Initial testing summary from repo inspection |
| 2026-12-17 | Commit hashes and introduction dates aligned with 16-commit history |
| 2026-12-17 | Referenced doc revision dates aligned to 2026-12-17 |
| 2026-12-20 | Linked live-AI / off-topic testing limits to LEARNING_REFLECTION; clarified manual vs automated scope |