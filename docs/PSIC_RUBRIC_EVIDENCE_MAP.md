# PSIC Standard Track — rubric evidence map

**Repository:** `aksharabharath/scioly_app_psic`

**Audience:** Judges evaluating the **2027 PSIC Standard Track** submission for **Pip**.

This document maps each **official rubric category** to what Pip does, where evidence lives on GitHub (or locally until published), known gaps, and coverage status. **No scores are predicted.**

| Category | Weight |
|----------|-------:|
| [Objective](#objective-10-points) | 10 |
| [SI Solution](#si-solution-20-points) | 20 |
| [Research](#research-15-points) | 15 |
| [Safety](#safety-10-points) | 10 |
| [Process](#process-15-points) | 15 |
| [SI Validation](#si-validation-10-points) | 10 |
| [Originality](#originality-10-points) | 10 |
| [Video](#video-10-points) | 10 |
| **Total** | **100** |

**Quick entry points:** [README](../README.md) · [Research index](research/README.md) · [Development process](PSIC_DEVELOPMENT_PROCESS.md) · [Validation overview](PSIC_VALIDATION_OVERVIEW.md) · [Safety overview](PSIC_SAFETY_OVERVIEW.md) · [Claims matrix](evidence/claims_and_evidence.md)

**Visibility:** **(public)** = on GitHub with the judge evidence publication set. **(local)** = team-only (ORISE PDF/HTML, video scripts, internal audits)—listed without hyperlinks below. **(ORISE)** = portal upload, not required on GitHub. Six Mermaid sources are on `main` today (`fig_01`, `fig_03`, `fig_04`, `fig_09`, `fig_10`, `fig_13`); `fig_02` and `fig_14` ship with the validation evidence commit.

---

## Objective — 10 points

### What the rubric evaluates

Clarity of the **educational problem**, target learners, measurable or specific project goals, and whether the work addresses a real need.

### What Pip does

- Addresses **Division B** Science Olympiad prep where **correct-only** feedback can leave **misconceptions** untouched (especially **Circuit Lab** series reasoning).
- **Specific objective:** Build a reasoning-first practice flow—**predict → explain → classify misconception patterns → compare meters**—so learners confront *why* they thought what they thought.
- **Success looks like:** Learners engage with explanation-first Circuit Lab stages and receive **pattern-specific** feedback when the rule classifier has single-match evidence; **honest** `unclear` otherwise.
- **Demonstrated today:** Working **guest** Series demo, 23-event catalog browsing, documented evaluation of the **classifier on synthetic text** (not learning outcomes).

### Evidence

| Evidence | Path / link | Public? |
|----------|-------------|---------|
| Project overview + problem framing | [README.md](../README.md) | **(public)** — PSIC judge hub with this commit |
| Literature-linked problem statement | [literature_review.md](research/literature_review.md) | **(public)** |
| Learning workflow diagram | [fig_04_learning_workflow.mmd](psic_submission/assets/fig_04_learning_workflow.mmd) | **(public)** |
| Same-answer / different-reasoning concept | [fig_01_same_answer_different_reasoning.mmd](psic_submission/assets/fig_01_same_answer_different_reasoning.mmd) | **(public)** |
| Claims traceability | [claims_and_evidence.md](evidence/claims_and_evidence.md) | **(public)** (may differ locally) |
| Video script alignment check | `psic_submission/PHASE4_VIDEO_SCRIPT_FACT_CHECK_2026-12-22.md` | **(local)** — not on GitHub |

### Gaps / strengtheners

- No **pre/post** learning metrics; objective is **process- and design-grounded**, not efficacy-proven.
- Ensure **final video** matches README counts and does not imply all 23 events have full interactives.

### Coverage status

**Partially documented** — problem and objectives are clear in README/research; **outcome measurement** intentionally absent (documented as limitation).

---

## SI Solution — 20 points

### What the rubric evaluates

Quality and appropriateness of the **information-system solution**: workflow, technology, how it solves the stated problem, and what is implemented vs planned.

### What Pip does

**Information-system view:** Pip is not only MC drills—it encodes a **diagnostic expert system** (rules in `grading.mjs`) that maps natural-language explanations to **misconception families**, couples them to **stage UI feedback**, and ties verification to **physics-based meter simulation**.

| Component | Behavior |
|-----------|----------|
| Catalog | 23 Division B events, 46 MC items (starter + transfer per event) |
| Guest demo | Full **Series Circuits** interactive only |
| Workflow | Predict → explain → `POST /api/guest/diagnose` → feedback → compare meters |
| Classifier | Deterministic pattern match + negation; **unclear** on 0 or 2+ hits |
| Physics | Client `I = V/(R₁+R₂)`; ideal series; documented examples |
| Optional | Signed-in progress, Switches interactive, coach/voice on full server with env gates |

### Evidence

| Evidence | Path | Public? |
|----------|------|---------|
| Live demo | https://pipscioly.vercel.app | External |
| Classifier source | [grading.mjs](../grading.mjs) | **(public)** |
| Guest UI flow | [public/app.js](../public/app.js), [public/diagram.js](../public/diagram.js) | **(public)** |
| Architecture | [fig_09_system_architecture.mmd](psic_submission/assets/fig_09_system_architecture.mmd) | **(public)** |
| Classifier flow | [fig_10_classifier_flow.mmd](psic_submission/assets/fig_10_classifier_flow.mmd) | **(public)** |
| Scope (23 + 2 interactives) | [fig_03_platform_scope.mmd](psic_submission/assets/fig_03_platform_scope.mmd), [catalog-lessons.test.mjs](../tests/catalog-lessons.test.mjs) | **(public)** |
| Physics validation | [physics_accuracy_review.md](evidence/validation/physics_accuracy_review.md) | **(public)** |
| Research → features | [research_to_features.md](evidence/research_to_features.md) | **(public)** |
| Technical evidence summary | `psic_submission/Pip_Technical_Evidence_Summary_2026-12-22.md` | **(local)** — ORISE appendix, not on GitHub |

### Gaps / strengtheners

- **Not every event** has an interactive lab; judges should not infer 23 circuit sims.
- Optional AI path exists; guest spot-check had optional cloud AI off—**deterministic rule-based** classification on the deployment via `/api/guest/diagnose`, not in the browser.
- Rendered PNG/SVG for all figures: optional—eight judge-facing `.mmd` sources on GitHub; PNG exports may remain **(local)** in `docs/psic_submission/assets/`.

### Coverage status

**Fully documented** for implemented guest + classifier path; **partial** for full-server-only features unless judges read scope table.

---

## Research — 15 points

### What the rubric evaluates

Background research, design rationale, human input methodology, and how research informed the solution— with limitations acknowledged.

### What Pip does

| Source type | Role in Pip |
|-------------|-------------|
| **Literature** | Misconceptions, self-explanation, feedback timing → predict/explain design |
| **Qualitative human** | **1 coach** (2026-12-07; [coach method](research/COACH_INTERVIEW_METHODOLOGY.md) / [coach findings](research/COACH_INTERVIEW_FINDINGS.md)) + **8 students**: **7** Circuit Lab post-use (**S01–S07**; [student method](research/STUDENT_INTERVIEW_METHODOLOGY.md) / [student findings](research/STUDENT_INTERVIEW_FINDINGS.md)) + **1** separate post-use **2026-12-14** (assembly [3]; not S01–S07) |
| **Synthetic eval** | Classifier waves—**not** student research |
| **Software tests** | Engineering confidence—not educational research |

### Evidence

| Evidence | Path | Public? |
|----------|------|---------|
| Literature review | [literature_review.md](research/literature_review.md) | **(public)** |
| Research index | [research/README.md](research/README.md) | **(public)** |
| Coach interview methodology | [COACH_INTERVIEW_METHODOLOGY.md](research/COACH_INTERVIEW_METHODOLOGY.md) | **(public)** |
| Coach interview findings (no transcript) | [COACH_INTERVIEW_FINDINGS.md](research/COACH_INTERVIEW_FINDINGS.md) | **(public)** |
| Student post-use interview methodology | [STUDENT_INTERVIEW_METHODOLOGY.md](research/STUDENT_INTERVIEW_METHODOLOGY.md) | **(public)** |
| Student post-use interview findings | [STUDENT_INTERVIEW_FINDINGS.md](research/STUDENT_INTERVIEW_FINDINGS.md) | **(public)** |
| Student interview question set | [STUDENT_INTERVIEW_PROTOCOL.md](research/STUDENT_INTERVIEW_PROTOCOL.md) | **(public)** |
| Research → design links | [research_to_features.md](evidence/research_to_features.md) | **(public)** |
| Private/team research guide (paraphrase boundaries) | [PRIVATE_RESEARCH_GUIDE.md](research/PRIVATE_RESEARCH_GUIDE.md) | **(public)** |
| Interview / evidence index (banners) | commits `be3fcd9`, `0effdf7` | **(public)** history |
| Sample size diagram | `psic_submission/assets/fig_02_research_sample.mmd` | **(public)** with validation evidence commit |

### Gaps / strengtheners

- **Very small** qualitative samples (**1 coach + 8 students**); **no** full transcripts in public repo; summaries are **paraphrase** (coach: Wispr Flow limits; students: AI-edited text not quoted verbatim).
- **S01–S07** documented **Circuit Lab** post-use only; **Dec 14** student is a **separate** interview—not combined with S01–S07.
- Coach interview **does not** document every protocol topic (e.g., how students self-check understanding; what they do when the coach is unavailable)—see findings doc.
- **No** measured learning outcomes—explicit in literature review.
- Do **not** cite synthetic classifier cases as student interviews; **Dec 20, 2026** coach label lock is separate from the **Dec 7** interview.

### Coverage status

**Partially documented** — strong literature + public coach and student interview docs + honest small-n limit; **weak** on representative user research and learning outcomes (acknowledged).

---

## Safety — 10 points

### What the rubric evaluates

Safe, appropriate use of technology with learners: privacy, data handling, content safeguards, and realistic deployment limits.

### What Pip does

- **Guest Series demo:** no account; explanation text **POSTed to `/api/guest/diagnose`** on the deployment; guest classification does **not** write explanations to Pip's account-progress database (per application code); Vercel/host **may** retain request data; meters **in browser**.
- **Conservative labels** and guest copy about personal info.
- **Optional** cloud AI/voice **off** on audited guest configuration.
- Signed-in mode adds DB persistence and optional providers—documented separately.

### Evidence

| Evidence | Path | Public? |
|----------|------|---------|
| Judge safety overview | [PSIC_SAFETY_OVERVIEW.md](PSIC_SAFETY_OVERVIEW.md) | **(public)** |
| Policy narrative | [PRIVACY_AND_SAFETY.md](safety/PRIVACY_AND_SAFETY.md) | **(public)** |
| Code audit | [privacy_safety_audit.md](evidence/validation/privacy_safety_audit.md) | **(public)** |
| Guest data flow | [guest_data_flow.md](evidence/validation/guest_data_flow.md) | **(public)** |
| Claims matrix | [privacy_claims_matrix.md](evidence/validation/privacy_claims_matrix.md) | **(public)** |
| Production spot-check | [production_spotcheck_2026-12-21.md](evidence/validation/production_spotcheck_2026-12-21.md) | **(public)** |
| Privacy diagram | `psic_submission/assets/fig_14_privacy_data_flow.mmd` | **(public)** with validation evidence commit |

### Gaps / strengtheners

- Host/Vercel logging not characterized empirically.
- No formal penetration test.

### Coverage status

**Fully documented** in combined safety docs including this overview; core audits on `main`.

---

## Process — 15 points

### What the rubric evaluates

Development process, iteration, decisions, testing during build, and student ownership of the work.

### What Pip does

Iterative build: catalog → grading benchmarks → guest demo → independent eval waves → classifier V2 → evidence/docs packaging. Milestones tied to Git and dated artifacts.

### Evidence

| Evidence | Path | Public? |
|----------|------|---------|
| Narrative (this pass) | [PSIC_DEVELOPMENT_PROCESS.md](PSIC_DEVELOPMENT_PROCESS.md) | **(public)** |
| Coach interview methodology (human input process) | [COACH_INTERVIEW_METHODOLOGY.md](research/COACH_INTERVIEW_METHODOLOGY.md) | **(public)** |
| Student post-use interview methodology | [STUDENT_INTERVIEW_METHODOLOGY.md](research/STUDENT_INTERVIEW_METHODOLOGY.md) | **(public)** |
| Timeline figure | `psic_submission/assets/fig_12_dev_timeline.mmd` | **(local)** — not in eight-figure publication set |
| Process / deploy notes | [docs/process/](process/) | **(public)** partial |
| Git history | `git log` on repo | **(public)** |

### Gaps / strengtheners

- Timeline PNG not on `main` if only local.
- Separate **administrative** support from coding in oral/video remarks.

### Coverage status

**Partially documented** on `main` via scattered process docs; **strengthened** by the public `PSIC_DEVELOPMENT_PROCESS.md`.

---

## SI Validation — 10 points

### What the rubric evaluates

How well the solution was **tested and validated**—appropriate to claims made.

### What Pip validates (three lanes)

1. **Software tests** — **170** passing documented @ `1937c8e` (2026-12-21); **`ec7ad221`** reports **175** with the same `npm test` after later test commits—see [testing_summary.md](evidence/testing_summary.md).
2. **Synthetic classifier evaluation** — Waves 1–3 with frozen-label protocols; see canonical index.
3. **Human qualitative** — 1 coach + 8 student interviews (7 Circuit Lab S01–S07 + 1 Dec 14 separate); design feedback only (not classifier accuracy on real writing).

**Critical distinctions:**

| Result | Meaning |
|--------|---------|
| **10/30** Wave 1 first pass | Real failure before iteration |
| **27/30** re-score | **Same** 30 labels—not holdout |
| **18/35** Wave 2 | Frozen **V1** @ `968c147` — **official** Wave 2 public result |
| **24/35** (`2026-12-23` locked, `gitHead` `ec7ad221`) | Supplementary rescore—**not** official Wave 2 (**18/35** V1) |
| **19/45** Wave 3 | Frozen **V2** @ `91e9d5c` — **public** JSON/MD; team-held source CSVs (checksums in JSON) |
| **44/44**, **16/16** dev/diag | Regression during development |

### Evidence

| Evidence | Path | Public? |
|----------|------|---------|
| Validation overview | [PSIC_VALIDATION_OVERVIEW.md](PSIC_VALIDATION_OVERVIEW.md) | **(public)** |
| Full eval write-up | [classifier_evaluation.md](evidence/validation/classifier_evaluation.md) | **(public)** |
| Canonical artifact index | `evidence/validation/EVALUATION_ARTIFACTS_CANONICAL.md` | **(public)** with validation evidence commit |
| Wave 1 narrative | [evaluation_results.md](validation/independent_evaluation/evaluation_results.md) | **(public)** |
| Wave 2 locked JSON | [classifier_eval_wave2_2026-12-22_reviewer_labels_locked.json](evidence/validation/results/classifier_eval_wave2_2026-12-22_reviewer_labels_locked.json) | **(public)** |
| Wave 3 frozen results | `evidence/validation/results/classifier_eval_wave3_2026-12-22.json` / `.md`; `evidence/validation/wave3/wave3_dataset_manifest_2026-12-22.md` | **(public)** with validation evidence commit — source CSVs team-held |
| Benchmark diagram | [fig_13_benchmark_results.mmd](psic_submission/assets/fig_13_benchmark_results.mmd) | **(public)** |
| Testing summary | [testing_summary.md](evidence/testing_summary.md) | **(public)** |

### Gaps / strengtheners

- Wave 3 **frozen JSON/MD** ship with the validation evidence commit; **re-running** still requires team-held CSVs (see manifest / `classifier_evaluation.md` there).
- No classroom validation of classifier on authentic student writing at scale.
- Deploy SHA not verified against eval commits.

### Coverage status

**Fully documented** for judges via this hub plus on-`main` Wave 1–2 results and `classifier_evaluation.md`; Wave 3 frozen artifacts and canonical index complete the story in the validation evidence commit.

---

## Originality — 10 points

### What the rubric evaluates

Novel or distinctive approach, creative use of SI concepts, contribution beyond a generic practice app.

### What Pip does (grounded in implementation)

- **Reasoning-first** gate before showing meters (not immediate answer check).
- Uses **explanations** to separate misconceptions that could yield similar predictions.
- **Transparent rule-based** diagnosis with explicit abstention—not opaque ML scoring.
- Couples diagnosis to **interactive verification** (series meter readings from physics code).
- Broader **event-aligned catalog** with Circuit Lab as the deep demonstration.

### Evidence

| Evidence | Path | Public? |
|----------|------|---------|
| Workflow + scope diagrams | fig_01, fig_03, fig_04 | **(public)** `.mmd` |
| Classifier design | [grading.mjs](../grading.mjs), fig_10 | **(public)** |
| Claims distinguishing Pip vs MC-only tools | [claims_and_evidence.md](evidence/claims_and_evidence.md) | **(public)** |
| Research → features originality rows | [research_to_features.md](evidence/research_to_features.md) | **(public)** |

### Gaps / strengtheners

- No competitive product survey proving uniqueness—avoid “first ever” language.
- Originality is **architectural and pedagogical**, not proven by higher synthetic accuracy alone.

### Coverage status

**Fully documented** in README + evidence matrix; comparative market study **not** present (optional strengthener).

---

## Video — 10 points

### What the rubric evaluates

Demonstration video quality: clear explanation of problem, solution, process, and outcomes within competition limits (~4 minutes).

### Repository support (technical context)

Judges can read README, rubric map, validation overview, and live demo **before/after** watching the video. **Demonstration video:** [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) (also on submission title page).

### Video evidence checklist (filming / export — external to Git)

| Item | Source of truth | Status |
|------|-----------------|--------|
| Product name **Pip**; Division B; Circuit Lab focus | README, script v4 | Align on camera |
| Live URL **pipscioly.vercel.app** | README | Use in film |
| **23** events, **46** MC, **1** guest interactive (`series`) | README, tests | Do not say “25 lessons” without defining |
| Workflow predict → explain → test → compare | fig_04, app | Demonstrate on guest path |
| **Rule-based** classifier, not ML | README, grading.mjs | Spoken + optional diagram |
| Evaluation: Wave 1 **10→27/30** (re-score not holdout), Wave 2 **18/35 V1**, Wave 3 **19/45 V2** (modest; **40%** always-`unclear` baseline) if mentioned | classifier_evaluation, fact-check doc | v4 script has no “await labels”; keep spoken eval honest and brief |
| No implied **learning gains** | literature_review | Say “design input” for interviews |
| Guest privacy: server sees explanation text; meters local | PSIC_SAFETY_OVERVIEW | Match spot-check |
| AI disclosure (tools, artwork) | `psic_submission/AI_DISCLOSURE_PRE_SUBMISSION.md` (local) | Confirm before naming tools on camera |
| Public video URL on title page | Assembly PDF / HTML | [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) |
| Duration ≤ competition limit | Script v4 | **Pending** export |

### Evidence in repo

| Evidence | Path | Public? |
|----------|------|---------|
| Script v4 | `psic_submission/Pip_PSIC_Video_Script_v4.md` | **(local)** — not on GitHub |
| Fact-check | `psic_submission/PHASE4_VIDEO_SCRIPT_FACT_CHECK_2026-12-22.md` | **(local)** — not on GitHub |
| Screenshots / broll guides | `psic_submission/screenshot_capture_guide.md` | **(local)** — not on GitHub |

### Gaps / strengtheners

- **Video not complete** in repository—category depends on **external** upload.
- Reconcile spoken **170** tests vs current `npm test` count at `HEAD` before filming if script numbers are cited on camera.

### Coverage status

**Partially documented** — technical facts available in repo; **video deliverable** and URL **not** evidenced on GitHub yet.

---

## Cross-reference: previous audit issues

| Issue | Resolution in this pass |
|-------|-------------------------|
| Dec 22 vs Dec 23 JSON | `evidence/validation/EVALUATION_ARTIFACTS_CANONICAL.md` (validation evidence commit) |
| Wave 2 pending language | Resolved in judge docs + `fig_13` (18/35 V1, Wave 3 19/45) |
| Wave 3 evidence | Frozen JSON/MD + Wave 3 manifest/PHASE2–3 in public batch; source CSVs team-held |
| `fig_13` benchmark summary | Includes 18/35, 19/45, 170 @ `1937c8e` |
| Fragmented judge navigation | This map + README links + PSIC overviews |

---

*Last updated: 2026-12-22 (documentation pass; repository HEAD `ec7ad22`).*