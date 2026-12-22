# Classifier V2 controlled experiment (2026-12-22)

## 1. Original baseline (pre-change)

| Item | Value |
|------|--------|
| Git `HEAD` | `968c1478211c063eb1990bad3ef99c733f3b32a4` |
| `grading.mjs` SHA-256 | `c66275dc4f1e76fdde16e637e20a864176ea2d7440b308acad63bcd4740732ac` |
| `tests/grading.test.mjs` tests | **17** (all pass) |
| Development benchmark (`grading-benchmark-cases.mjs`) | **44/44** (100%) |
| Diagnostic holdout (`grading-holdout-cases.mjs`) | **16/16** (100%) |
| Reviewed regression (`grading-reviewed-regression-cases.mjs`) | **32/32** (100%) |
| Wave 1 frozen label audit (in-memory, `independent_cases_reviewed.mjs`) | **27/30** |
| V2 paraphrase suite | *did not exist* |

Baseline captured via `node scripts/grading-benchmark.mjs`, `node scripts/grading-holdout-benchmark.mjs`, and `node --test tests/grading.test.mjs` without modifying canonical Wave 1/Wave 2 datasets or official scored Wave 2 artifacts.

**Working tree at experiment start (preserved, not reset):** evaluation-runner changes, untracked Wave 2 `_reviewer_labels_locked` results, `wave2_reviewer_labels.mjs`, and extensive untracked `docs/psic_submission/**` assets (see §9).

## 2. Hypothesis

Wave 2 over-abstention on scientifically valid paraphrases was driven by **narrow lexical lists** in `grading.mjs`, not by conflict logic or stage gates failing incorrectly. Targeted additions for **branching synonyms**, **equal-current informal phrases**, and **open-stage pathway/probe wording**—without broadening consumption or near-battery rules—should improve **development paraphrase recall** while keeping benchmark/holdout/reviewed suites and negative safeguards intact.

## 3. Pattern changes (`grading.mjs`)

### Area A — branching synonyms

**`NO_SPLIT_PATTERNS`** (added):

- `current` … `cannot|can't|…|fork`
- `cannot|can't|…|fork` … `current` (bounded window)

**`SERIES_PATH_REASON_PATTERNS`** (added):

- `nothing forks off`
- `no split` / `no splits`
- `current|charge` … `cannot|can't|…|peel off`
- `cannot|can't|…|peel off sideways`

### Area B — same-current paraphrases

**`SAME_PATH_PATTERNS`** (added):

- `(both )?meters tie`
- `shares|sharing a single current value`
- `both sides show (the )?same amps`

Transfer still requires `(samePath && SERIES_PATH_REASON) || NO_SPLIT` (unchanged control flow in `classifyLocally`).

### Area C — open-circuit paraphrases

**`OPEN_PATH_PATTERNS`** (added):

- `gap at the switch`
- `no complete pathway`
- `not a|without a complete pathway`

**`NO_CURRENT_PATTERNS`** (added):

- `neither probe` … `sees|gets|has` … `flow|current` (bounded)
- `no steady current`

**Safeguard (logic, not pattern bloat):** `openStageContradictoryCurrentReadings()` — if open-stage text has no-current cues **and** a **nonzero** numeric `read/show … N amps` (`N > 0`), return `unclear` before the open conjunct. Preserves existing contradiction behavior (e.g. “No current, but … read 0.2 amps”).

### Area D — consumption / near-battery

**No changes** to `USES_CURRENT_PATTERNS` or `NEAR_BATTERY_PATTERNS`.

## 4. Test cases added

**Fixture:** `scripts/grading-v2-controlled-paraphrase-cases.mjs` — **16** independently authored cases (not Wave 2 text).

**Runner:** `tests/grading.test.mjs` → `v2 controlled paraphrase experiment cases (2026-12-22)`.

| ID | Stage | Expected | Role |
|----|-------|----------|------|
| V2P01 | predict | same-path | meters tie |
| V2P02 | predict | unclear | fork wording without equality/current fork claim |
| V2P03 | predict | unclear | tie + consumption contradiction |
| V2P04 | predict | unclear | bare “both sides” |
| V2P05 | predict | unclear | negated tie |
| V2T01 | transfer | same-path | same amps + cannot fork |
| V2T02 | transfer | unclear | same amps without path reasoning |
| V2T03 | transfer | same-path | no splits + single current value |
| V2T04 | transfer | unclear | single value without path reasoning |
| V2T05 | transfer | same-path | peel off + identical amps |
| V2O01 | open | open-no-current | gap at switch + neither probe |
| V2O02 | open | open-no-current | pathway + no steady current |
| V2O03 | open | unclear | pathway only |
| V2O04 | open | unclear | switch off only |
| V2O05 | open | unclear | no current only |
| V2O06 | open | unclear | contradiction nonzero vs no steady current |

## 5. Regression results (post-change)

| Gate | Result |
|------|--------|
| `tests/grading.test.mjs` | **18/18** pass (was 17 tests) |
| `tests/guest-circuit.test.mjs` | pass |
| `tests/classifier-independent-eval.test.mjs` | **9/9** pass |
| `node scripts/grading-benchmark.mjs` | **44/44**, mismatches none |
| `node scripts/grading-holdout-benchmark.mjs` | **16/16**, FP on expected-unclear **0** |
| Reviewed regression (in test suite) | **32/32** |

## 6. Before / after development metrics

| Suite | Before | After |
|-------|--------|-------|
| Benchmark | 44/44 | 44/44 |
| Holdout | 16/16 | 16/16 |
| Reviewed regression | 32/32 | 32/32 |
| Wave 1 frozen audit | 27/30 | **27/30** (unchanged) |
| V2 paraphrase positives | n/a | **6/6** |
| V2 paraphrase negatives (stay unclear) | n/a | **10/10** |
| V2 false positives on negative cases | n/a | **0** |
| V2 coverage (non-unclear on positive set) | n/a | **100%** on fixture |

**No new Wave 2 evaluation was run.** Official Wave 2 scored artifact `classifier_eval_wave2_2026-12-22_reviewer_labels_locked.json` was not modified or rescored. Improvements on development fixtures **do not** establish independent generalization.

## 7. False-positive checks

- Holdout **H01–H02** position-only: still `unclear`.
- Open **H12**, **V2O04**, **V2O05**: partial answers still `unclear`.
- Transfer **H08**, **V2T02**, **V2T04**: path-only or equality-only still `unclear`.
- Contradiction **H06**, **V2P03**, **V2O06**: still `unclear`.
- Explore **H14**: still `unclear`.

## 8. Remaining limitations (measured vs hypothesized)

**Confirmed still out of scope / not addressed:**

- Consumption metaphors (`flow`, `spent`, `gadget`) — Area D frozen.
- Near-battery `supply` / `positive post` without battery token — Area D frozen.
- Pure analogies without electrical equality tokens (Wave 2 **I2-012** class).
- Predict stage: `one path` without `meters tie` / same-amps patterns unless other `SAME_PATH` hits.
- `nothing forks off` alone does not imply same-path on predict (by design; **V2P02**).

**Hypothesis (not re-measured on Wave 2):** These pattern additions would reduce false abstentions on paraphrase-heavy independent cases without increasing FP on unclear-labeled cases.

## 9. Files modified

| Path | Change |
|------|--------|
| `grading.mjs` | Pattern lists + `openStageContradictoryCurrentReadings` |
| `scripts/grading-v2-controlled-paraphrase-cases.mjs` | **new** fixture |
| `tests/grading.test.mjs` | V2 experiment test |
| `docs/evidence/validation/classifier_v2_controlled_experiment_2026-12-22.md` | this report |

**Not modified:** canonical Wave 1/Wave 2 CSVs, frozen reviewer labels, `classifier_eval_wave2_2026-12-22_reviewer_labels_locked.*`, Wave 1 independent case module.

**Note:** Running `tests/classifier-independent-eval.test.mjs` briefly rewrote `classifier_eval_wave2_2026-12-22_reviewer_labels_locked.*` with post-V2 scores; those files were **reverted** immediately to the frozen Phase 3 snapshot (**18/35**, abstentions **33**) via `git checkout` on the result paths. No rescore is reported in this experiment. The runner test may still refresh `classifier_eval_wave1_2026-12-22.*` / pending `classifier_eval_wave2_2026-12-22.*` when executed.

## 10. New `grading.mjs` SHA-256

`6ebd239cc53b7d2fbab128817296b6214538b0a1a32e60548435201481875c2b`

## 11. Official evaluation artifacts

Wave 1 and Wave 2 **independent evaluation protocols, frozen labels, and official Wave 2 reviewer-locked scores** were **not** changed or rescored as part of this experiment.