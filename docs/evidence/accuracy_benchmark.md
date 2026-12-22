# Accuracy evaluation — Circuit Lab local classifier

**Synthetic data only:** developer-written practice answers, **not** real student submissions. **Does not** measure learning gains or classroom performance.

**Classifier:** `grading.mjs` (deterministic rules).

## Where files live

| Artifact | Path |
|----------|------|
| Development runner + metrics | `scripts/grading-benchmark.mjs`, `scripts/grading-benchmark-cases.mjs` (44 cases) |
| Diagnostic / regression runner | `scripts/grading-holdout-benchmark.mjs`, `scripts/grading-holdout-cases.mjs` (16 cases) |
| Methodology | [docs/validation/GRADING_BENCHMARK.md](../validation/GRADING_BENCHMARK.md) |
| Improvement narrative | [accuracy_progress.md](accuracy_progress.md) |
| Tests | `tests/grading.test.mjs` (44 dev + 16 diagnostic cases) |
| **Independent 30-case** (reviewer labels) | [docs/validation/independent_evaluation/](../validation/independent_evaluation/evaluation_results.md) |

## Reproduce current results

```sh
cd scioly_app_psic
npm run benchmark
npm run benchmark:holdout
node --test tests/grading.test.mjs
```

## Latest run (after 2026-12-20 grading improvements)

**Git baseline reference:** `01bd627` (pre-improvement classifier on branch `feature/pip-guest-demo-release`).

### Development suite (44 synthetic)

| Metric | Value |
|--------|-------|
| Correct / incorrect | **44 / 0** |
| Overall accuracy | **100.0%** |
| Abstention (predicted `unclear`) | 47.7% |
| False positives when expected = `unclear` | **0** |

### 16-case diagnostic suite (synthetic; labels unchanged)

| Metric | Value |
|--------|-------|
| Correct / incorrect | **16 / 0** |
| Overall accuracy | **100.0%** |
| Abstention (predicted `unclear`) | **50.0%** (8/16) |
| False positives when expected = `unclear` | **0** |
| Expected-label misses | **0** |

**Interpretation:** This suite was used to **diagnose** phrasing gaps and now serves as **regression** coverage. A perfect score here does **not** prove generalization to new student wording — see [accuracy_progress.md](accuracy_progress.md).

## Historical snapshot (pre-improvement, same 16 cases)

| Metric | Before (2026-12-20, commit `01bd627`) |
|--------|----------------------------------------|
| Correct / incorrect | 10 / 6 |
| Overall accuracy | 62.5% |
| Abstention rate | 87.5% (14/16 predicted `unclear`) |
| False positives on expected-`unclear` | 0 |
| Expected-label → `unclear` misses | 6 |

Full before/after table: [accuracy_progress.md](accuracy_progress.md).

## Independent 30-case evaluation (reviewer gold labels, synthetic)

**Label lock: 2026-12-20.** Thirty **developer-authored synthetic** explanations; a **human reviewer** (the same Science Olympiad coach who participated in qualitative research on **2026-12-07**) assigned expected labels **before** the initial scoring run. Texts are **not** real student submissions. Labels were **not** changed because Pip disagreed. Subsequent **rule changes** and a **27/30 re-score** on the **same** 30 examples occurred after the first pass (see [classifier_evaluation_protocol.md](validation/classifier_evaluation_protocol.md)).

| Metric | Baseline `01bd627` | Improved `57606f8` |
|--------|-------------------:|-------------------:|
| Exact-label accuracy | **33.3%** (10/30) | **33.3%** (10/30) |
| Abstention rate | **100%** | **100%** |
| False positives on expected-`unclear` | **0** | **0** |

**Initial scoring (commit `57606f8`, pre–iteration-2):** 10/30, 0% coverage, 0 FP on expected-`unclear`.

**After iteration-2 pattern work (same 30 labels — development/diagnostic comparison, not new independent validation):** **27/30 (90%)**, coverage **56.7%**, abstention **43.3%**, **0** FP on expected-`unclear`, selective accuracy **100%** when committing. Remaining abstentions vs reviewer: **N002, N005, N027** (see [accuracy_progress.md](accuracy_progress.md) §8).

Details: [evaluation_results.md](../validation/independent_evaluation/evaluation_results.md).

Reproduce 30-case scoring: `node docs/validation/independent_evaluation/run_independent_evaluation.mjs`