# Classifier independent evaluation protocol

**Applies to:** Pip Circuit Lab local classifier (`grading.mjs` → `classifyLocally`).

## Supported outputs (implementation truth)

| Stage | Allowed labels |
|-------|----------------|
| `predict`, `transfer` | `uses-current`, `near-battery`, `same-path`, `unclear` |
| `open` | `open-no-current`, `unclear` |
| `explore` | `unclear` only (always) |

Categories are pattern-matched on normalized student text; conflicting cues → `unclear`.

## Dataset tiers (leakage boundaries)

| Tier | Location | Role | Import in `node --test`? |
|------|----------|------|-------------------------|
| Development benchmark | `scripts/grading-benchmark-cases.mjs` (44) | Iteration + `grading.test.mjs` | **Yes** |
| Diagnostic holdout | `scripts/grading-holdout-cases.mjs` (16) | Regression after fixes | **Yes** |
| Reviewed regression | `scripts/grading-reviewed-regression-cases.mjs` (30) | Failure-pattern regressions derived from wave-1 misses | **Yes** |
| **Independent wave 1** | `docs/validation/independent_evaluation/` (`N001`–`N030`) | Reviewer gold labels locked **2026-12-20** | **No** |
| **Independent wave 2** | `docs/evidence/validation/independent_eval_wave2_candidates.csv` | **Pending** reviewer labels | **No** |

**Do not** copy independent examples into development fixtures before labeling is complete.

After wave-1 scoring, `grading-reviewed-regression-cases.mjs` reused **verbatim phrases** from wave-1 misses for development. Wave-1 is therefore **no longer an untouched** generalization test at current HEAD — it remains a **frozen label set** for reproducible scoring and audit.

## Labeling procedure (human reviewers)

1. Provide reviewers only: `labeling_rubric.md`, `reviewer_packet.md` (or wave-2 CSV text column), blank label sheet — **no** Pip predictions or benchmark scores.
2. Each row: `case_id`, `stage`, `student_response`, `expected_classification`, `rationale`, `reviewer_id` (pseudonym), `labeling_status`.
3. Valid labels must match `allowedClassifications(stage)`.
4. Resolve disagreements between two reviewers before locking; document resolution in rationale notes.
5. **Never** change labels because Pip disagrees.

**Wave 2 completion:** fill `expected_classification` and `rationale`, set `labeling_status` to `LOCKED`, copy to `reviewer_labels_wave2_YYYY-MM-DD.csv`, generate a sealed `.mjs` mirror (do not import into unit tests).

## Freezing

1. Record lock date and reviewer completion.
2. Compute SHA-256 of the locked CSV and sealed case module; record in evaluation reports.
3. Wave-1 checksums (2026-12-21 inspection):
   - `reviewer_labels_final_2026-12-20.csv`: `6e5e91d1c14b0ed86916e9009f38d44a7483c23bbdc14d6cd7e1e27215280e05`
   - `independent_cases_reviewed.mjs`: `a4f484e43631cef42f20bdb31aa110f28bd9848c03cd6999baf55ea2a44f50eb`
4. Wave-2 candidates checksum (pending labels):
   - `independent_eval_wave2_candidates.csv`: `7a3f1893b60a58ecf010bfe82ba813bd9d786268ab823fa5e6c72a0302d443be`

Any edit to locked label files **invalidates** prior accuracy claims unless re-scored and documented.

## Evaluation runner

```sh
cd scioly_app_psic
# Wave 1 (labeled — metrics allowed)
node docs/evidence/validation/run_classifier_independent_eval.mjs --dataset wave1

# Wave 2 (pending labels — no accuracy)
node docs/evidence/validation/run_classifier_independent_eval.mjs --dataset wave2

# Legacy JSON-only runner (wave 1)
node docs/validation/independent_evaluation/run_independent_evaluation.mjs
```

Outputs: `docs/evidence/validation/results/classifier_eval_<dataset>_<date>.json` and `.md`.

## Integrity rules

- Do not tune `grading.mjs` using independent labels or wave-2 candidates as an optimization target.
- Report mismatches without changing the classifier during evaluation tasks.
- A new **untouched** independent claim requires a **new** reviewer-labeled set that has not been used for regression authoring.

## Wave-2 candidate authoring (2026-12-21)

35 synthetic Division B–style responses (`I2-001`–`I2-035`), newly written for this protocol. Not copied from benchmark, holdout, wave-1, or reviewed-regression strings (verified by `tests/classifier-independent-eval.test.mjs`).