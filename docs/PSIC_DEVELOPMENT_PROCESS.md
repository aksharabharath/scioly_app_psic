# PSIC development process (judge-facing narrative)

**Rubric: Process (15 points).** Chronological story of how Pip was built and iterated—milestones from repository history and dated evidence, not a commit dump.

**Attribution:** Application design and implementation are by the student author. Team leader registration support, coach/student feedback, and AI tooling disclosure are documented separately; they do not replace student authorship of the software and classifier rules.

---

## 1. Problem identification

**Goal:** Improve Division B Science Olympiad practice so learners fix **reasoning**, not only letter answers.

**Evidence:** PSIC objective research prep (`72c7748`), [`docs/research/literature_review.md`](research/literature_review.md) (misconception literature, correct-only feedback limits), eventual guest demo focus on **Circuit Lab series** misconceptions.

---

## 2. Background research and design decisions

**Activities:** Literature review on misconceptions, self-explanation, and feedback; small **qualitative** input (one coach paraphrase, one student retrospective—**n=2**).

**Decisions encoded in product:**

| Decision | Rationale | Evidence |
|----------|-----------|----------|
| Predict → explain before meters | Force reasoning before outcome | [`fig_04_learning_workflow.mmd`](psic_submission/assets/fig_04_learning_workflow.mmd), `public/app.js` |
| Rule-based `classifyLocally` vs ML | Explainable, testable patterns for Division B explanations | [`grading.mjs`](../grading.mjs), [`fig_10_classifier_flow.mmd`](psic_submission/assets/fig_10_classifier_flow.mmd) |
| `unclear` when patterns conflict | Reduce false certainty | Classifier flow diagram, tests |
| Guest path: Series only, text-first | Safer public demo | `edf3281`, guest tests, [`production_spotcheck_2026-12-21.md`](evidence/validation/production_spotcheck_2026-12-21.md) |

---

## 3. Initial architecture (full server → public guest)

**Milestones:**

- **Practice platform** with Division B catalog and Circuit Lab stages (`b890902`, `1d376ed`).
- **Grading benchmark** and misconception cases (`ec83ee1`, `086cbdd`).
- **Guest Circuit Lab** on Vercel (`36bc619` merge, `a7d3de6` README).
- **Architecture diagram** sources added for PSIC (`1e7a035`).

**Stack:** Vanilla JS front end, Node/`server.mjs` locally, Vercel `api/` in production; optional Turso/SQLite for signed-in users.

---

## 4. Learning workflow implementation

Built staged Series investigation: prediction, explanation capture, server diagnosis, compare-stage ammeters driven by **`calculateCurrent`** in [`public/diagram.js`](../public/diagram.js). Physics validation documented in `21c90f8` and [`physics_accuracy_review.md`](evidence/validation/physics_accuracy_review.md).

---

## 5. Rule-based classifier and benchmarks

**Classifier** grew in [`grading.mjs`](../grading.mjs) with regression tests (`tests/`).

| Milestone | Date (commit) | Note |
|-----------|---------------|------|
| Synthetic dev benchmark | `ec83ee1` era | **44/44** — not independent eval |
| Diagnostic holdout-style suite | documented in benchmark docs | **16/16** regression |
| Independent **Wave 1** protocol | `d8fc928` | 30 cases; labels before iteration story |
| Wave 1 first pass failure | `01bd627` era | **10/30**, 100% abstain — drove iteration |
| Wave 1 re-score | post-iteration | **27/30** on **same** labels |
| Wave 2 frozen **V1** eval | `968c147` (protocol/commits from `d8fc928` / `029b000` era) | **18/35** on locked labels |
| V2 paraphrase iteration | `91e9d5c` | **16/16** fixture; Wave 3 **19/45** frozen eval (public JSON/MD with validation evidence commit) |

See [`classifier_evaluation.md`](evidence/validation/classifier_evaluation.md) and `evidence/validation/EVALUATION_ARTIFACTS_CANONICAL.md` (validation evidence commit).

---

## 6. Interactive circuit experience and catalog scope

- **23** Division B **event** lessons with **46** MC items (2 per event).
- **2** interactives (`series`, `switches`); **guest** exposes **`series`** only.
- Switches lesson and full coach APIs require local/full server (`1d376ed`).

Scope diagram: [`fig_03_platform_scope.mmd`](psic_submission/assets/fig_03_platform_scope.mmd).

---

## 7. Testing, debugging, and privacy hardening

- Test count documented: **170** @ `1937c8e` ([`testing_summary.md`](evidence/testing_summary.md)); **`ec7ad221`** adds **175** passing via the same `npm test` after `029b000` / `91e9d5c` test files—cite **170** for submission reproducibility unless re-verified.
- Guest privacy audits (`f65b046`, `314459b`, `ec204a0`).
- Production guest spot-check (`production_spotcheck_2026-12-21.md`).
- UI/accessibility polish on guest labels (`ec7ad22`).

---

## 8. Feedback incorporation

Coach and student retrospectives influenced explain-first flow and conservative classification—documented in [`research_to_features.md`](evidence/research_to_features.md). **No** formal usability study or learning outcome measurement.

---

## 9. PSIC documentation and evidence packaging

- Claims matrix (`25d5361`), literature review publication (`1937c8e`), evidence reconciliation commits (`007115b`, `75fa8e1`, `968c147`).
- Six Mermaid sources on `main`; judge hub with this commit; `fig_02` / `fig_14` and ORISE PDF/video scripts in `docs/psic_submission/` remain local—see [`psic_submission/README.md`](psic_submission/README.md).

---

## 10. Limitations and next steps

| Limitation | Planned direction (not shipped) |
|------------|----------------------------------|
| Classifier generalization modest on synthetic waves | Fresh holdout set; more paraphrase + negative tests |
| n=2 qualitative sample | Small usability study if resourced |
| No measured learning outcomes | Out-of-scope for current evidence |
| Production deploy SHA not pinned in docs | Verify deploy ↔ commit in ops checklist |

Roadmap figure (local): `fig_15_roadmap.mmd`.

---

## How to verify milestones

```sh
git log --oneline -- docs/evidence docs/validation grading.mjs public/
npm test
```

Do **not** re-run frozen Wave 2/3 classifier exports for judging; use locked JSON/MD artifacts.