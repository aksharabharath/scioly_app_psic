# Research-to-product traceability (public engineering evidence)

Connects **documented grading and benchmark work** to Pip’s Circuit Lab local classifier. This file does **not** publish qualitative interview findings.

**Does not** claim classroom learning gains or real-student grading accuracy.

## Implemented — local Circuit Lab grading (`grading.mjs`)

| Engineering goal | Evidence | Status |
|------------------|----------|--------|
| Recognize common misconception labels conservatively | Development 44-case + diagnostic 16-case suites | **Regression-tested** — see [accuracy_benchmark.md](accuracy_benchmark.md) |
| Reduce over-abstention on new informal phrasing | Iteration 2 patterns + `grading-reviewed-regression-cases.mjs` | **Regression-tested** |
| Hold out a reviewed synthetic set for honest coverage measurement | [Independent evaluation](../validation/independent_evaluation/) | **Documented** — initial 10/30 independent; 27/30 post–iteration-2 **diagnostic** re-score |
| Abstain when evidence conflicts or is incomplete | `unclear` policy; zero FP on expected-`unclear` in synthetic suites | **Verified in benchmarks** |

## Proposed / partial (not validated by public metrics)

| Direction | Notes |
|-----------|--------|
| Broader events beyond Circuit Lab | Out of scope for current benchmarks |
| Cloud coach (`/api/coach`) alignment with local labels | Not benchmarked in `docs/evidence/` |
| UX copy informed by private qualitative work | Themes **not** published here |

## Qualitative research linkage

Thematic interview synthesis (two retained interviews) is in [educator_interview_findings.md](../research/findings/educator_interview_findings.md). Rows tying themes to product behavior are **not** added here until public-use permission is verified; see [interview_inventory.md](interview_inventory.md).

## Accuracy work (primary public artifact)

Classifier methodology: [GRADING_BENCHMARK.md](../validation/GRADING_BENCHMARK.md).  
Progress narrative: [accuracy_progress.md](accuracy_progress.md).
