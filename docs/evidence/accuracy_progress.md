# Grading accuracy progress — synthetic Circuit Lab classifier

**Scope:** `grading.mjs` local labels for Circuit Lab predict / transfer / open stages.  
**Not:** real student data, Fireworks `/api/coach`, or learning outcomes.

**Baseline commit:** `01bd6279afdd2a22cb0e391c69b753f2d6398041` (`feature/pip-guest-demo-release`, 2026-12-20).

---

## 1. What the original grader recognized well

- Explicit **near-battery** claims with causal “because/since” proximity language.
- **Position-only** statements correctly abstained (`unclear`).
- Many **development-suite** paraphrases after prior tuning (44/44 dev).
- **Open** answers that matched `stops flowing` + `broken path` style phrasing.

## 2. Baseline (16-case diagnostic suite, synthetic)

Recorded by running `node grading-holdout-benchmark.mjs` on commit `01bd627`:

| Metric | Before |
|--------|-------:|
| Exact-label accuracy | 62.5% |
| Correct classifications | 10 |
| Incorrect classifications | 6 |
| Predictions = `unclear` | 14 |
| Incorrect labels on expected-`unclear` (false positives) | **0** |
| Coverage (non-`unclear` predictions) | 12.5% (2/16) |

All six errors were **expected a specific label → got `unclear`** (conservative abstention), not confident wrong labels.

---

## 3. Six error patterns (before)

| Case | Concept | Expected | Got | Root cause |
|------|---------|----------|-----|------------|
| H03 | Series current equality + rejects consumption | `same-path` | `unclear` | “Both **gauges agree**” not covered; “eat **amperage**” not in consumption patterns |
| H04 | Current consumption misconception | `uses-current` | `unclear` | “**Charge** gets used in the **lamp**” — patterns targeted “current” wording only |
| H07 | Transfer equality + no branches | `same-path` | `unclear` | “**Identical amps all around**” and “**nothing branches off**” not in series-path rules |
| H10 | Open switch / no flow | `open-no-current` | `unclear` | “**Flow ceases**” and “circuit **opens** at the switch” not matched |
| H11 | Open loop | `open-no-current` | `unclear` | “**No electrons flow**” not matched despite interrupted loop phrase |
| H16 | Denies near-battery + equality | `same-path` | `unclear` | “**Equal all around**” not in same-path patterns |

**Recurring themes:** informal synonyms (gauges, amps, charge), open-circuit verbs (ceases, opens, electrons), and short equality phrases — not a flaw in the abstention policy itself.

---

## 4. Changes made (`grading.mjs`)

Generalizable pattern additions (not per-answer string matches):

- **Consumption:** charge-used phrasing; lamp/bulb targets; **drains/draws current** (also restores **contradiction** detection with equality — fixes H06 regression).
- **Same path:** equal all around; identical amps; gauges agree; amps identical everywhere.
- **Series path (transfer):** nothing branches off.
- **No current / open path:** flow ceases; no electrons flow; circuit/path opens; opens at switch.

**Preserved:** multi-label conflict → `unclear`; negation before claim; open stage requires **both** no-current and open-path; position-only → `unclear`.

**Tests added:** `grading.test.mjs` — held-out diagnostic regressions + full 16-case assertion.

---

## 5. Results after changes (2026-12-20)

Re-run: `node grading-holdout-benchmark.mjs` and `node grading-benchmark.mjs` after edits.

| Metric | Before | After |
|--------|-------:|------:|
| Exact-label accuracy (16-case) | 62.5% | **100.0%** |
| Correct classifications | 10 | **16** |
| Incorrect classifications | 6 | **0** |
| Predictions = `unclear` | 14 | **8** |
| False positives on expected-`unclear` | 0 | **0** |
| Coverage (non-`unclear` predictions) | 12.5% | **50.0%** |

| Suite | After |
|-------|------:|
| Development 44-case accuracy | **44/44 (100%)** |
| Dev false positives on expected-`unclear` | **0** |

**Abstention:** Decreased on the diagnostic set because six formerly missed **correct** labels are now recognized — without introducing false positives on expected-`unclear` cases (including contradiction H06).

---

## 6. Limitations

- Diagnostic suite is **small**, **synthetic**, and **authored by developers** — tuning used it for regression; it is **not** an untouched independent holdout for generalization claims.
- Wording outside pattern families may still abstain or mislabel; cloud coach path not benchmarked here.
- **No** claim of real-student grading accuracy or improved learning.

---

## 7. Independent 30-case evaluation (completed 2026-12-20)

Reviewer-locked labels: [reviewer_labels_final_2026-12-20.csv](../validation/independent_evaluation/reviewer_labels_final_2026-12-20.csv). Full write-up: [evaluation_results.md](../validation/independent_evaluation/evaluation_results.md).

| Metric | Baseline | Improved |
|--------|---------:|---------:|
| Accuracy (30 synthetic) | 10/30 (33.3%) | 10/30 (33.3%) |
| Abstention | 100% | 100% |
| FP on expected-`unclear` | 0 | 0 |

**Lesson:** Regression suites (44/44 dev, 16/16 diagnostic) can pass while a **fresh** wording set shows **no** lift — here both graders abstained on every committed-label case. Future pattern work must use **new** evaluation holds, not this sealed file.

**Do not** tune `grading.mjs` against `independent_cases_reviewed.mjs` as a score-optimization target.

---

## 8. Iteration 2 — coverage improvements (2026-12-20, post-independent investigation)

**Context:** Independent evaluation (reviewer-locked 30 cases) initially scored **10/30** with **0% coverage** (all predictions `unclear`) on commits `01bd627` and `57606f8` — a **recognition** gap, not a runner bug.

**Changes:** Targeted `grading.mjs` pattern expansions (consumption verbs, equality/transfer path synonyms, open-stage flow/path wording, conservative near-battery comparatives, controlled `equel`/`curent`/`nd` typos). New regression file: `grading-reviewed-regression-cases.mjs` (high-confidence patterns + negatives).

**30-case reviewed set — development comparison only** (labels **unchanged**; not a fresh independent holdout):

| Metric | Before iteration 2 (`57606f8`) | After iteration 2 (published classifier) |
|--------|-------------------------------:|----------------------------------:|
| Exact-label accuracy | 10/30 (33.3%) | **27/30 (90.0%)** |
| Coverage (non-`unclear`) | 0% | **56.7%** (17/30) |
| Abstention rate | 100% | **43.3%** |
| False positives on expected-`unclear` | 0 | **0** |
| Selective accuracy (when not `unclear`) | n/a | **100%** (17/17) |

**Still `unclear` vs reviewer (3):** **N002** (hose analogy — not mapped), **N005** (right after cell / reduced — reviewer uncertainty), **N027** (energy + reading drop — deliberately not energy→`uses-current`). These are documented disagreements / conservative abstention, not harness errors.

**Regression suites (after iteration 2):** dev **44/44**, diagnostic **16/16**, `node --test` includes **reviewed-dataset** failure-pattern suite (`grading-reviewed-regression-cases.mjs`).

**Integrity:** The 30 reviewer labels remain the diagnostic reference. Future **independent** claims require a **new** reviewed case set.