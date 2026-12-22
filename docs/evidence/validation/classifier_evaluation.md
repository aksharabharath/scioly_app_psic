# Circuit Lab classifier — independent evaluation evidence

**Validation date:** 2026-12-21
**Git HEAD inspected:** `1937c8e338ecad011c16cdd7098082c4a9d2b429` (historical evaluation HEAD for the **2026-12-21** run documented here—not the current `origin/main` tip **`1e7a035547f1609c56bf6e4443d5135bd94f83c1`** as of 2026-12-22)
**Classifier:** `grading.mjs` (`classifyLocally`)

Automated scoring against reviewer labels. **Not** real-student validation; **not** an independent physics review.

## What was inspected

- **Implementation:** `grading.mjs` regex tiers (`USES_CURRENT`, `NEAR_BATTERY`, `SAME_PATH`, open-stage dual requirements, negation handling).
- **Development data:** 44-case benchmark, 16-case diagnostic holdout, 30-case reviewed regression (`grading-reviewed-regression-cases.mjs`) — used in `node --test`.
- **Prior independent work:** `docs/validation/independent_evaluation/` (30 cases, labels locked 2026-12-20).
- **Leakage check:** Independent wave-1 is **not** imported under `tests/`; regression cases **do** include verbatim wave-1 phrases (documented in regression file header).

## Labeling status

| Dataset | Cases | Status |
|---------|------:|--------|
| Wave 1 (`N001`–`N030`) | 30 | **Completed** — **30 developer-authored synthetic** explanations; human reviewer (interviewed coach, **2026-12-07**) locked labels (`reviewer_labels_final_2026-12-20.csv`); single review pass per README |
| Wave 2 (`I2-001`–`I2-035`) | 35 | **`PENDING_INDEPENDENT_LABELING`** — candidate text only; **no accuracy reported** |

Two-reviewer adjudication was **not** recorded in the repository for wave 1; uncertainty notes appear in the CSV for nine cases.

## Independence and contamination

**Wave 1 (first scoring 2026-12-20):** Cases were held sealed before labeling; initial grader commits (`01bd627`, `57606f8`) scored **10/30** with **100% abstention** — see `docs/validation/independent_evaluation/evaluation_results.md`.

**After that pass:** `grading-reviewed-regression-cases.mjs` added patterns aligned with wave-1 miss wording (e.g. N004, N011). Re-scoring the **same** 30 labels at reproducibility commit `1937c8e` is **audit / regression against frozen gold**, not a fresh independent generalization study.

**Wave 2:** Authored 2026-12-21 for a future untouched evaluation once independently labeled.

## Wave-1 results at reproducibility commit `1937c8e` (2026-12-21)

**Command:**

```sh
node docs/evidence/validation/run_classifier_independent_eval.mjs --dataset wave1
```

**Machine-readable:** `docs/evidence/validation/results/classifier_eval_wave1_<date>.json` (generated on run; latest at HEAD inspection: `classifier_eval_wave1_2026-12-22.json`)

| Metric | Value |
|--------|------:|
| Exact-label accuracy | **27 / 30 (90.0%)** — **re-score** on same 30 labels after regression work (**not** independent generalization) |
| Abstention rate | **43.3%** |
| Coverage (non-`unclear` predictions) | **56.7%** |
| Selective accuracy (when not `unclear`) | **100%** (17/17) |
| False positives on expected `unclear` | **0** |

**Ground-truth distribution:** `same-path` 8, `unclear` 10, `uses-current` 4, `near-battery` 4, `open-no-current` 4.

**Remaining mismatches (conservative abstentions):**

| ID | Reviewer label | Pip | Note |
|----|----------------|-----|------|
| N002 | `same-path` | `unclear` | Hose analogy without explicit current/amps vocabulary |
| N005 | `near-battery` | `unclear` | Pick-A / proximity without explicit comparative-current pattern |
| N027 | `uses-current` | `unclear` | Energy wording; reading drop without consumption cue |

## Wave 2

**Command:**

```sh
node docs/evidence/validation/run_classifier_independent_eval.mjs --dataset wave2
```

Status `PENDING_INDEPENDENT_LABELING` — metrics withheld until `expected_classification` is filled.

**To finish labeling:** see `classifier_evaluation_protocol.md` (provide rubric + CSV to reviewer, lock file, update checksums, re-run runner).

## Limitations

- Small synthetic sets; one documented reviewer pass on wave 1.
- Does not evaluate Fireworks `/api/coach` paths.
- High selective accuracy with moderate coverage reflects **intentional abstention** on ambiguous phrasing.
- **Do not** infer Division B classroom accuracy from these suites.

## Automated verification

```sh
npm test
```

Includes `tests/classifier-independent-eval.test.mjs` (overlap guard + runner smoke tests).

## Related documents

- [classifier_evaluation_protocol.md](classifier_evaluation_protocol.md)
- [docs/validation/independent_evaluation/evaluation_results.md](../../validation/independent_evaluation/evaluation_results.md) — historical first-pass results
- [docs/evidence/accuracy_benchmark.md](../accuracy_benchmark.md) — development benchmark context