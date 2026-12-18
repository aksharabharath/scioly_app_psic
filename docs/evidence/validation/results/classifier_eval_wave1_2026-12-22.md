# Classifier independent evaluation run

**Dataset:** independent_wave1_N001_N030
**Status:** COMPLETE
**Date:** 2026-12-22
**Git HEAD:** `21c90f8cde63beae86b7521c4f3563fe5fee13ce`
**Classifier:** `/Users/radha/scioly-pip/scioly_app_psic/grading.mjs`

## Frozen dataset checksums (SHA-256)

- `docs/validation/independent_evaluation/reviewer_labels_final_2026-12-20.csv`: `6e5e91d1c14b0ed86916e9009f38d44a7483c23bbdc14d6cd7e1e27215280e05`
- `docs/validation/independent_evaluation/independent_cases_reviewed.mjs`: `a4f484e43631cef42f20bdb31aa110f28bd9848c03cd6999baf55ea2a44f50eb`

**Label lock metadata:** {"completedDate":"2026-12-20","graderCommitsEvaluated":["01bd6279afdd2a22cb0e391c69b753f2d6398041","57606f8daa68b6b8c5bc6be7c000618d28227c6f"],"labelSource":"Independent coach/science educator review (de-identified); see reviewer_labels_final_2026-12-20.csv"}

## Summary

| Metric | Value |
|--------|------:|
| Labeled cases | 30 |
| Exact-label accuracy | 27/30 (90.0%) |
| Abstention rate (predicted unclear) | 43.3% |
| Coverage (non-unclear predictions) | 56.7% |
| Selective accuracy | 100.0% |
| False positives on expected unclear | 0 |

## Ground-truth counts

- `uses-current`: 4
- `near-battery`: 4
- `same-path`: 8
- `open-no-current`: 4
- `unclear`: 10

## Per-class precision / recall / F1

| Class | P | R | F1 | tp | fp | fn |
|-------|--:|--:|--:|---:|---:|---:|
| uses-current | 100.0% | 75.0% | 85.7% | 3 | 0 | 1 |
| near-battery | 100.0% | 75.0% | 85.7% | 3 | 0 | 1 |
| same-path | 100.0% | 87.5% | 93.3% | 7 | 0 | 1 |
| open-no-current | 100.0% | 100.0% | 100.0% | 4 | 0 | 0 |
| unclear | 76.9% | 100.0% | 87.0% | 10 | 3 | 0 |

## Confusion matrix (rows = expected, cols = predicted)

expected \\ pred | uses-current | near-battery | same-path | open-no-current | unclear
--- | --- | --- | --- | --- | ---
uses-current | 3 | 0 | 0 | 0 | 1
near-battery | 0 | 3 | 0 | 0 | 1
same-path | 0 | 0 | 7 | 0 | 1
open-no-current | 0 | 0 | 0 | 4 | 0
unclear | 0 | 0 | 0 | 0 | 10

## Mismatches

- **N002** [predict]: expected `same-path`, predicted `unclear`
  - "Think of one garden hose — the flow you measure at both ends matches if nothing leaks out sideways"
- **N005** [predict]: expected `near-battery`, predicted `unclear`
  - "I'd pick A — right after the cell the current hasn't been reduced yet"
- **N027** [predict]: expected `uses-current`, predicted `unclear`
  - "The load burns energy so the reading past it drops"

---

_Automated run against reviewer labels. Not classroom validation._
