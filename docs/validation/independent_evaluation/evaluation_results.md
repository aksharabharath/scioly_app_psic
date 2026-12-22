# Independent evaluation results

**Status:** **Complete** (reviewer labels locked; scoring run 2026-12-20)  
**Data:** Synthetic student explanations — **not** real student submissions.

## 1. Why the 16-case diagnostic suite was insufficient

That suite was used to **diagnose** phrasing gaps and then **fix** `grading.mjs`. Its later **16/16** score measures **regression**, not whether **new** wording generalizes. This 30-case set was held **sealed** until an independent reviewer assigned expected labels.

## 2. How the 30 cases were created

Developer-authored Division B-style responses for Pip’s `predict`, `transfer`, and `open` Circuit Lab prompts (`N001`–`N030`). Not copied from the 44-case development or 16-case diagnostic files. Style tags for analysis: `authoring_style_index.csv` (team only).

## 3. Independent review

| Field | Value |
|-------|--------|
| Reviewer role | **Human reviewer** — the same de-identified Science Olympiad **coach** who participated in a qualitative interview on **2026-12-07** (team-confirmed); labeling task is **separate** from the interview paraphrase |
| Text source | **Developer-authored synthetic** Division B-style explanations (`N001`–`N030`) — **not** real student submissions |
| Labels file | [reviewer_labels_final_2026-12-20.csv](reviewer_labels_final_2026-12-20.csv) |
| Review completion | **2026-12-20** |
| Cases labeled | **30 / 30** |
| Label distribution | `same-path` **8**, `unclear` **10**, `uses-current` **4**, `near-battery` **4**, `open-no-current` **4** |

### Verification (evaluation team)

- All rows have `expected_classification` and `scientific_justification`.
- Valid labels only; `open-no-current` used only on `open` stage.
- Nine cases include reviewer **uncertainty notes**; **labels were locked as submitted** after confirming rubric alignment (contradictions → `unclear`; transfer partial → `unclear`; open stage missing path or flow → `unclear`).

### Uncertainty cases (locked outcome)

| Case | Label | Resolution |
|------|-------|------------|
| N002 | `same-path` | Analogy accepted as equal-flow intent |
| N005 | `near-battery` | Proximity / pick A framing dominates |
| N008, N017 | `unclear` | Contradiction per rubric |
| N009, N015, N027 | Committed misconception labels | Informal wording noted; label stands |
| N024, N026 | `unclear` | Hedged / incomplete open reasoning |

Gold labels live in [independent_cases_reviewed.mjs](independent_cases_reviewed.mjs). **Do not change labels to match Pip.**

## 4. Evaluation run

| Field | Value |
|-------|--------|
| Evaluation date | **2026-12-20** |
| Baseline grader | `01bd627` (`_grading_snapshot_01bd627.mjs` from git) |
| Improved grader | `57606f8` (repo root `grading.mjs`) |
| Runner | `node docs/validation/independent_evaluation/run_independent_evaluation.mjs` |
| Machine-readable summary | [evaluation_results_2026-12-20.json](evaluation_results_2026-12-20.json) |

## 5. Metrics — baseline vs improved

| Metric | Baseline `01bd627` | Improved `57606f8` |
|--------|-------------------:|-------------------:|
| Total reviewed cases | 30 | 30 |
| Exact-label accuracy | **33.3%** (10/30) | **33.3%** (10/30) |
| Correct classifications | 10 | 10 |
| Incorrect classifications | 20 | 20 |
| Predictions = `unclear` | **30** | **30** |
| Abstention rate | **100%** | **100%** |
| Coverage (non-`unclear` predictions) | **0%** | **0%** |
| Selective accuracy (when not `unclear`) | *undefined* (0 committed predictions) | *undefined* |
| False positives on expected-`unclear` | **0** | **0** |

### How to read this

- **Overall accuracy** here is **only** agreement on the full 30 labels — not classroom performance.
- **100% abstention** with **33.3% accuracy** means Pip said `unclear` on **every** response; it was **right** on the 10 genuinely ambiguous cases and **wrong** (abstained) on all 20 cases the reviewer marked with a committed misconception or correct label.
- **Zero false positives** on expected-`unclear` — Pip did **not** over-label ambiguous answers; the failure mode is **under-commitment** (excessive abstention) on this new wording set.
- **Baseline and improved grader scored identically** on this independent set: diagnostic-suite fixes did **not** transfer to these 30 phrases (e.g. informal “soaks up amperage,” “lines up on gauges,” “one route,” hose analogy, flatline wording).

## 6. Confusion matrix (both graders — identical)

Rows = reviewer expected; columns = Pip predicted.

| expected \\ predicted | uses-current | near-battery | same-path | open-no-current | unclear |
|-------------------------|-------------:|-------------:|----------:|----------------:|--------:|
| uses-current | 0 | 0 | 0 | 0 | **4** |
| near-battery | 0 | 0 | 0 | 0 | **4** |
| same-path | 0 | 0 | 0 | 0 | **8** |
| open-no-current | 0 | 0 | 0 | 0 | **4** |
| unclear | 0 | 0 | 0 | 0 | **10** |

### Committed-label misses (predicted `unclear`, reviewer expected a label)

N001, N002, N003, N004, N005, N009, N010, N011, N013, N014, N015, N018, N019, N020, N022, N025, N027, N028, N029, N030.

## 7. Performance by response style (reviewer-expected label)

Using `authoring_style_index.csv` — **accuracy = whether Pip matched reviewer** (not scientific correctness):

| Style bucket | n | Pip exact match |
|--------------|--:|----------------:|
| Misconception (D_*) | 9 | 0 (all abstained) |
| Short / analogy correct (A_*, B_short) | 8 | 0 |
| Open correct paraphrase | 5 | 0 |
| Genuinely unclear (E_*, F_contradiction where label unclear) | 8 | 8 |

Pip matched **only** items the reviewer labeled `unclear`.

## 8. Regression suites (after grading iteration 2)

| Suite | Result |
|-------|--------|
| `node --test` | **86 / 86** pass |
| Development 44-case | **44 / 44**; **0** FP on expected-`unclear` |
| Diagnostic 16-case | **16 / 16**; **0** FP on expected-`unclear` |
| `grading-reviewed-regression-cases.mjs` | Via `grading.test.mjs` |

### Development re-score (same 30 reviewer labels)

| Metric | Initial (`57606f8`) | After iteration 2 |
|--------|--------------------:|------------------:|
| Correct / 30 | 10 | **27** |
| Coverage | 0% | **56.7%** |
| Abstention | 100% | **43.3%** |
| FP on expected-`unclear` | 0 | **0** |
| Selective accuracy | n/a | **100%** (17/17 commits) |

**Remaining label mismatches (3):**

| Case | Reviewer label | Pip | Note |
|------|----------------|-----|------|
| **N002** | `same-path` | `unclear` | Reviewer uncertainty: hose analogy without explicit current/amps — grader intentionally does not map flow analogies. |
| **N005** | `near-battery` | `unclear` | Reviewer uncertainty: proximity / pick-A vs uses-current overlap — grader requires explicit comparative patterns, not “after the cell” alone. |
| **N027** | `uses-current` | `unclear` | Reviewer locked label on reading drop; grader treats energy-only wording as insufficient without a current-consumption cue (see `ID-A4` negative). |

These are **documented conservative abstentions**, not proof the reviewer was wrong.

## 9. Limitations and next steps

- **n = 30**, synthetic, one reviewer — not representative of all Division B students.
- First pass was **independent** (10/30, 0% coverage). Re-scoring after iteration 2 is **development/diagnostic**, not proof of generalization.
- **Do not** change reviewer labels to improve metrics.
- Next **independent** claim requires a **new** reviewed case set.
- Does **not** measure Fireworks `/api/coach` or learning outcomes.

## 10. Reproduce

```sh
cd scioly_app_psic
git show 01bd627:grading.mjs > docs/validation/independent_evaluation/_grading_snapshot_01bd627.mjs
node docs/validation/independent_evaluation/run_independent_evaluation.mjs docs/validation/independent_evaluation/_grading_snapshot_01bd627.mjs
node docs/validation/independent_evaluation/run_independent_evaluation.mjs
```