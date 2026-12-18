# Pip — reasoning-first Science Olympiad practice

**Pip** is a browser-based practice environment for **Science Olympiad Division B**. It targets a common test-prep gap: students often learn **whether** an answer is correct without fixing **why** they chose it. For **Circuit Lab**, Pip asks learners to **predict and explain** before showing meter readings, then classifies explanation **patterns** with a **deterministic, rule-based** expert system in [`grading.mjs`](grading.mjs)—**not** a machine-learning model—and responds with misconception-oriented feedback plus an **interactive circuit simulation**.

This repository accompanies a **2027 Presidential Science Challenge (PSIC), Standard Track** submission. Judges can use this page as the main entry point; deeper evidence lives under [`docs/`](docs/).

### PSIC judge hub

| Document | Purpose |
|----------|---------|
| [**Rubric evidence map**](docs/PSIC_RUBRIC_EVIDENCE_MAP.md) | All **8** rubric categories (100 points) → evidence paths and gaps |
| [**Development process**](docs/PSIC_DEVELOPMENT_PROCESS.md) | Milestone narrative (not a commit log) |
| [**Validation overview**](docs/PSIC_VALIDATION_OVERVIEW.md) | Tests vs. synthetic evaluation vs. human feedback |
| [**Safety overview**](docs/PSIC_SAFETY_OVERVIEW.md) | Guest data flow and honest limits |
| **Evaluation artifacts (canonical)** | `docs/evidence/validation/EVALUATION_ARTIFACTS_CANONICAL.md` (validation evidence commit); until then see [`classifier_evaluation.md`](docs/evidence/validation/classifier_evaluation.md) |
| [**Submission folder guide**](docs/psic_submission/README.md) | What is public on GitHub vs local vs ORISE upload |

---

## Live demonstration

**Public site:** [https://pipscioly.vercel.app](https://pipscioly.vercel.app)

**What works without an account (verified by configuration spot-check, 2026-12-21):**

| Feature | Guest visitor |
|---------|----------------|
| Browse **23** Division B event lessons | Yes |
| Full **Series Circuits** interactive lab (predict → explain → compare meters) | Yes |
| Text-only explanations | Yes |
| Deterministic rule-based classification via `POST /api/guest/diagnose` (`aiAvailable: false` on spot-check; runs on deployment, not in the browser) | Yes |
| Meter math in the browser | Yes |
| Hosted voice / optional cloud AI | **Off** on audited guest config |
| Saved progress / accounts | No |
| Other interactives (e.g. Switches lesson) | Full server + sign-in only |

Details: [`docs/evidence/validation/production_spotcheck_2026-12-21.md`](docs/evidence/validation/production_spotcheck_2026-12-21.md). The **deployed Git commit** was **not** independently verified against any single repository SHA.

---

## How Pip works (Circuit Lab guest path)

1. **Predict** — Learners state an idea before compare-stage ammeters appear.
2. **Explain** — Free text is sent to `POST /api/guest/diagnose` for classification.
3. **Classify** — On the deployment host, [`classifyLocally`](grading.mjs) (deterministic rules) matches normalized text to authored patterns (`uses-current`, `near-battery`, `same-path`, `open-no-current`, or `unclear` when evidence is weak or conflicting).
4. **Feedback** — [`public/app.js`](public/app.js) branches to targeted prompts and advances the stage.
5. **Compare** — [`calculateCurrent`](public/diagram.js) computes ideal series current: **I = V / (R₁ + R₂)**. Both meters show the **same** loop current (e.g. **6 V**, **10 Ω + 20 Ω → 0.20 A**; **30 Ω** second resistor → **0.15 A**).

**Optional AI:** When an operator enables `PIP_EXTERNAL_AI` and a Fireworks key, the client may request a model label from a **fixed allowed set**; **meter values always come from application code**, not the model. See [`lib/diagnose.mjs`](lib/diagnose.mjs).

**Diagrams (Mermaid sources on `main`):**

| Figure | Path |
|--------|------|
| Learning workflow | [`docs/psic_submission/assets/fig_04_learning_workflow.mmd`](docs/psic_submission/assets/fig_04_learning_workflow.mmd) |
| Platform scope | [`docs/psic_submission/assets/fig_03_platform_scope.mmd`](docs/psic_submission/assets/fig_03_platform_scope.mmd) |
| Classifier flow | [`docs/psic_submission/assets/fig_10_classifier_flow.mmd`](docs/psic_submission/assets/fig_10_classifier_flow.mmd) |
| Guest architecture | [`docs/psic_submission/assets/fig_09_system_architecture.mmd`](docs/psic_submission/assets/fig_09_system_architecture.mmd) |
| Evaluation summary | [`docs/psic_submission/assets/fig_13_benchmark_results.mmd`](docs/psic_submission/assets/fig_13_benchmark_results.mmd) |
| Qualitative interview sample (1 coach + 8 students) | `docs/psic_submission/assets/fig_02_research_sample.mmd` (validation evidence commit) |
| Guest privacy flow | `docs/psic_submission/assets/fig_14_privacy_data_flow.mmd` (validation evidence commit) |

Render on GitHub or any Mermaid viewer; PNG exports in submission folders are optional for readers.

---

## Scope and lesson counts (verified in code)

| Item | Count | Notes |
|------|------:|-------|
| **Division B events** in catalog | **23** | [`tests/catalog-lessons.test.mjs`](tests/catalog-lessons.test.mjs), [`public/olympiad.js`](public/olympiad.js) |
| **Multiple-choice practice items** | **46** | Each event: **starter + transfer** (2 × 23) |
| **Interactive circuit investigations** | **2** | `series`, `switches` — full server / signed-in |
| **Guest interactive** | **1** | `series` only |

**Not “25 lessons”:** Submission materials sometimes mean **23 event lessons + 2 interactives**, not 25 separate events. The video script’s “forty-six authored questions” refers to the **46** MC items above—not 46 events.

Catalog MC practice uses letter grading and optional `/api/coach` on the **full server**; only the **Series** lab uses the misconception classifier described here.

---

## Technical architecture (concise)

| Layer | Technology | Role |
|-------|------------|------|
| Frontend | Vanilla JavaScript modules in [`public/`](public/) | UI, stages, diagram |
| Circuit physics | Client-side [`diagram.js`](public/diagram.js) | Ideal DC series / open switch |
| Classifier | [`grading.mjs`](grading.mjs) | Regex / keyword rules |
| Server | Node [`server.mjs`](server.mjs) locally; Vercel [`api/`](api/) in production | Static files + APIs |
| Accounts (optional) | SQLite or Turso via [`@libsql/client`](package.json) | Progress when configured |
| Optional providers | Fireworks (classify/coach), Deepgram (voice) | Gated off by default |

---

## Research and evaluation (honest summary)

**Literature** (design motivation only—not proof Pip works): [`docs/research/literature_review.md`](docs/research/literature_review.md).

**Keep these categories separate:**

| Kind | What it is | Example result | What it does **not** prove |
|------|------------|----------------|----------------------------|
| Automated tests | Engineering regression | **170** tests @ `1937c8e` ([`testing_summary.md`](docs/evidence/testing_summary.md)) | Learning gains |
| Dev benchmark | Author-written synthetic cases | **44/44** ([`accuracy_benchmark.md`](docs/evidence/accuracy_benchmark.md)) | Student accuracy |
| Diagnostic suite | Regression after rule changes | **16/16** | Unseen holdout |
| Wave 1 | 30 synthetic texts; labels locked before scoring | **10/30** first pass (100% abstain) → **27/30** **re-score on same 30** | Independent holdout |
| Wave 2 | 35 synthetic; **V1** classifier | **18/35** ([locked results](docs/evidence/validation/results/classifier_eval_wave2_2026-12-22_reviewer_labels_locked.md)) | V2 performance |
| V2 fixture | 16 authored paraphrase cases | **16/16** ([experiment](docs/evidence/validation/classifier_v2_controlled_experiment_2026-12-22.md)) | Generalization |
| Wave 3 | 45 synthetic; **frozen V2** (`91e9d5c`) | **19/45**; **97.8%** abstention; **40%** always-`unclear` baseline | Classroom validation |

Full protocol: [`docs/evidence/validation/classifier_evaluation.md`](docs/evidence/validation/classifier_evaluation.md). Claim traceability: [`docs/evidence/claims_and_evidence.md`](docs/evidence/claims_and_evidence.md).

**Qualitative input:** **One coach** (December 7, 2026; [methodology](docs/research/COACH_INTERVIEW_METHODOLOGY.md), [findings](docs/research/COACH_INTERVIEW_FINDINGS.md)) and **eight students** total—**one** separate post-use conversation **December 14, 2026** (themes in [submission assembly](docs/psic_submission/Pip_PSIC_11page_Assembly.md), not S01–S07) plus **seven** additional **Circuit Lab** post-use interviews **S01–S07** ([methodology](docs/research/STUDENT_INTERVIEW_METHODOLOGY.md), [findings](docs/research/STUDENT_INTERVIEW_FINDINGS.md)). Paraphrase only; **not** efficacy, classifier validation, or representative sampling. Index: [`docs/research/README.md`](docs/research/README.md).

---

## Privacy and safety

- Guest explanations are **transmitted to the deployment** for classification. The guest classification path does not write explanations to Pip's account-progress database. Vercel, hosting infrastructure, or server logs may still retain request data.
- **Meters** are calculated in the browser.
- Guest production spot-check: **no** hosted voice; **rule-based** classification on the deployment when optional cloud AI is off (`aiAvailable: false`).
- **Not claimed:** COPPA/FERPA compliance, “all data on device,” or zero host logging.

Primary references: [`docs/safety/PRIVACY_AND_SAFETY.md`](docs/safety/PRIVACY_AND_SAFETY.md), [`docs/evidence/validation/privacy_safety_audit.md`](docs/evidence/validation/privacy_safety_audit.md), [`docs/evidence/validation/guest_data_flow.md`](docs/evidence/validation/guest_data_flow.md).

---

## Repository guide for judges

Use the [**PSIC judge hub**](#psic-judge-hub) first, then:

| Goal | Start here |
|------|------------|
| Claims ↔ evidence | [`docs/evidence/claims_and_evidence.md`](docs/evidence/claims_and_evidence.md) |
| Classifier evaluation | [`docs/evidence/validation/classifier_evaluation.md`](docs/evidence/validation/classifier_evaluation.md) |
| Wave 1 narrative | [`docs/validation/independent_evaluation/evaluation_results.md`](docs/validation/independent_evaluation/evaluation_results.md) |
| Physics checks | [`docs/evidence/validation/physics_accuracy_review.md`](docs/evidence/validation/physics_accuracy_review.md) |
| Production guest check | [`docs/evidence/validation/production_spotcheck_2026-12-21.md`](docs/evidence/validation/production_spotcheck_2026-12-21.md) |
| PSIC diagram sources | [`docs/psic_submission/assets/`](docs/psic_submission/assets/) (six `.mmd` on `main` today; `fig_02` + `fig_14` with validation evidence commit) |
| Application source | [`grading.mjs`](grading.mjs), [`public/app.js`](public/app.js), [`public/diagram.js`](public/diagram.js) |

**Local-only until pushed:** ORISE PDF/HTML/video scripts and other material under `docs/psic_submission/` not listed in the judge hub above (see [`docs/psic_submission/README.md`](docs/psic_submission/README.md)).

---

## Future work

Documented priorities include a **fresh holdout** evaluation set, broader paraphrase coverage with strong negative tests, small-n usability study, and UX clarity (vocabulary/visuals). These are **proposed**, not shipped features.

---

## Running locally (developers)

**Node.js 22.13+.** No `npm install` required for core server/tests.

```sh
node server.mjs
# http://127.0.0.1:4317 — guest demo at /#guest/circuit
npm test
npm run benchmark
npm run benchmark:holdout
```

Vercel guest deployment notes: [`docs/process/VERCEL_GUEST_DEPLOY.md`](docs/process/VERCEL_GUEST_DEPLOY.md). Full accounts, voice, Switches interactive, and `/api/coach` require the **full local server** and optional env gates ([`.env.example`](.env.example), [`lib/privacy-features.mjs`](lib/privacy-features.mjs)).

Circuit physics reference: [OpenStax Physics — series circuits](https://openstax.org/books/physics/pages/19-2-series-circuits).

**Limits:** Synthetic classifier benchmarks and automated tests do **not** measure student learning or competition readiness. Lesson completion flags record practice progress only.