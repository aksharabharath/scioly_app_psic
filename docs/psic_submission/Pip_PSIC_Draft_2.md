---
title: "Pip: Reasoning-First Science Olympiad Practice"
subtitle: "2027 Presidential SI Challenge — Standard Track"
author: "[Student name per registration]"
date: "December 2026"
---

> **Archived draft — not current product documentation.** Prefer `README.md`, `docs/psic_submission/Pip_PSIC_11page_Assembly.md`, and `docs/evidence/claims_and_evidence.md` for submission-era counts (e.g. **23** event lessons + **2** interactives; **170** `npm test` cases as of 2026-12-21 remediation). Do not cite this file’s wording as live production truth.

\newpage

# Executive Summary

Science Olympiad students often practice with multiple-choice and short-answer items that reveal **whether** an answer is correct but rarely **why** a specific wrong answer was chosen. Two students can select the same incorrect option for entirely different reasons; a useful tutor should examine that reasoning before choosing feedback.

**Pip** is a learning platform I built for Division B Science Olympiad preparation. It asks learners to explain their thinking, uses **deterministic keyword-and-pattern rules** (not a trained machine-learning model) to recognize common misconceptions, and connects those interpretations to targeted feedback and an interactive practice experience. The public **guest demonstration** at [https://pipscioly.vercel.app](https://pipscioly.vercel.app) implements this loop for the **Series Circuits** lab lesson. The broader platform catalogs **23 event-aligned guided practice lessons** across all **23 Division B events**; guest users can **browse** the full catalog but interact without an account only on Series Circuits.

Evidence supporting this submission combines: (1) **qualitative research**—one de-identified Science Olympiad coach interview (researcher paraphrase) and one student **post-use retrospective interview** on **December 14, 2026** (verbatim quotes, not a think-aloud study); (2) **synthetic benchmark suites**—44/44 development cases and 16/16 diagnostic regression cases; an initial **independent** review of 30 labeled explanations scored **10/30**, later **re-scored to 27/30** on the **same** 30 examples after documented rule iteration (this re-score is **not** an independent holdout); and (3) **170 automated tests** passing in the repository test suite at HEAD `1937c8e338ecad011c16cdd7098082c4a9d2b429` (2026-12-21; re-run at final submission SHA). I do **not** claim measured learning gains, retention outcomes, or regulatory compliance (COPPA/FERPA).

Optional cloud AI (Fireworks/DeepSeek) can be enabled on deployments that set explicit environment flags; the guest configuration checked during audit reported **`aiAvailable: false`**, meaning the demonstrated guest path used **local classification** on the server.

\newpage

# Problem Definition and Motivation

Division B Science Olympiad spans many events—from study-heavy topics to hands-on labs—that reward **transfer** to unfamiliar scenarios, not only memorized keys. When students miss a practice question, a common workflow is to read the official answer, update a binder, and continue. That workflow helps when the gap was a missing fact; it fails when the gap is a **stable misconception** (for example, treating current as something that is “used up” in a series circuit).

A coach-reported pattern motivates Pip’s design: after wrong answers, many students check the key, say they understand, and move on unless a coach or partner asks, **“Why was your first answer wrong?”** Without that step, the same misconception can reappear at the next invitational. Coaches also describe bandwidth limits—many students and events, limited weekly contact—so individualized reasoning review at scale is difficult.

Multiple-choice scoring treats all selections of option B alike. Tutoring should not. Pip’s central design problem is therefore:

> **How can a digital practice tool elicit student reasoning and respond with feedback matched to the misconception, not only to correctness?**

[FIGURE 1: Two students, same selected answer, different reasoning and different feedback needs — see `assets/fig_01_same_answer_different_reasoning.mmd`]

*Figure 1. Conceptual comparison: identical selected answers can imply different instructional responses when explanations differ.*

\newpage

# Preliminary Research and User Insights

## Methods

I conducted **two** qualitative activities. These are **not** a large or representative user study.

| Activity | Participant | Format | Evidence type |
|----------|-------------|--------|----------------|
| Educator interview | One Science Olympiad coach (de-identified) | Structured questions; **researcher paraphrase** of responses | Themes Q1–Q9; **no verbatim transcript** in retained records |
| Student interview | One Division B–age student | **Post-use retrospective** on **14 December 2026**, after using Pip | **Verbatim** quotations recorded with guardian permission for de-identified competition use |

The student session was **not** a think-aloud usability protocol. I do not count informal earlier use as a separate participant unless documented as such; **no separate fourth-grade participant record** was found in private research files.

[FIGURE 2: Research evidence summary — one coach paraphrase interview and one student retrospective — see `assets/fig_02_research_sample.mmd`]

## Selected findings

**From the coach interview (paraphrase):** Lab and physics events are difficult because they require diagrams, multi-step reasoning, and troubleshooting. Students often move on after wrong answers unless someone probes reasoning. Coaches want tools that **catch misconceptions** against an authored key, explain steps—not only final answers—and help between limited coaching sessions.

**From the student interview (verbatim):**

- On misconception detection: *“It actually caught the exact weird thing I was thinking.”*
- On reflection behavior: *“I didn't really go back and figure out why because I just wanted to be done.”*
- On usability: vocabulary felt advanced (*“like it forgot I'm not in 8th grade”*); the student wanted **more visual, moving explanations** of circuit behavior.

These findings reinforced requirements to (1) require explanations, (2) preserve conservative classification when wording is ambiguous, and (3) invest in clearer visuals for abstract concepts.

\newpage

# Project Objective and Design Requirements

## Objective

Build a Science Olympiad practice platform that treats **student explanations as first-class input** and connects them to **event-specific practice**, starting with a rigorous **Series Circuits** interactive lab suitable for public guest demonstration.

## Functional requirements (implemented or in scope)

1. **Elicit explanations** after selected responses in the circuit lab flow.  
2. **Classify explanations** with transparent, testable rules (`grading.mjs`).  
3. **Map classifications to feedback** and optional circuit manipulations (e.g., resistor swap for specific labels).  
4. **Simulate ideal series circuits in the browser** with ammeter readings derived from \(I = V / (R_1 + R_2)\).  
5. **Provide a 23-event Division B catalog** of guided practice lessons.  
6. **Restrict guest interactivity** to Series Circuits while allowing catalog browsing.  
7. **Start guest sessions automatically** after acknowledgment—guest mode is **text-only** (no hosted voice/microphone on the public guest path).  
8. **Support signed-in accounts** with progress persistence via **Turso/libSQL** (or local SQLite in development)—distinct from guest diagnosis storage.

## Non-goals (explicit)

- Replacing coaches or claiming classroom-scale efficacy from n=1 interview.  
- Presenting the rule engine as a trained ML model.  
- Claiming COPPA/FERPA compliance or that **all** processing stays on the device (guest explanations are sent to the deployment API for classification).

\newpage

# The Pip Platform

Pip combines a **static web client** (`public/`) with **serverless API routes** on Vercel (`api/`) and optional **local full-stack** mode (`server.mjs`) for development.

## Catalog scope

At audit commit `0fbf9a7`, the practice catalog defines **23** lessons aligned to **23** Division B events (`public/olympiad.js`, `practiceLessons` map). Public-facing README text that mentions “25” lessons is **out of date** relative to the implementation; the submission uses **23** unless separately counting additional full-server investigation modes.

## Guest versus signed-in experience

| Mode | Catalog | Interactive lessons | Voice / mic | Answer persistence in account DB |
|------|---------|---------------------|-------------|----------------------------------|
| **Guest** | Browse all | **Series Circuits only** | **Text-only** on public guest path | **No** account DB persistence for guest diagnoses |
| **Signed-in** | Full access per account rules | Broader lesson access | Subject to capability flags and configuration | Progress via Turso/SQLite |

Guests acknowledge a test-drive notice; the circuit demo then **starts automatically** without a separate “Start session” control.

[FIGURE 3: Platform scope — 23-lesson catalog with guest interactivity on Series Circuits only — see `assets/fig_03_platform_scope.mmd`]

[FIGURE 3b: Screenshot S2 — Division B catalog in guest mode — **capture required**]

*Figure 3b. Production catalog (screenshot placeholder). Guests can open other event cards only in a browse/sign-in-gated sense.*

\newpage

# Learning Experience: Series Circuits Case Study

The guest Series Circuits lesson implements a staged flow in `public/app.js`:

1. **Predict** — Learner answers a current-prediction question **before** ammeters are shown on the initial screen.  
2. **Compare** — After submitting an explanation, the system classifies text via `POST /api/guest/diagnose`, returns feedback, and **shows ammeters** with readings computed in the browser.  
3. **Switch** — Learner may change a resistor value to observe updated readings.

## Demonstration values

| Configuration | Battery | Resistors | Total R | Current (both meters, ideal series) |
|---------------|---------|-----------|---------|--------------------------------------|
| Initial | 6 V | 10 Ω + 20 Ω | 30 Ω | **0.20 A** |
| Modified | 6 V | 10 Ω + 30 Ω | 40 Ω | **0.15 A** |

Current is **equal** at both measurement points in the same series loop. Swapping resistor **order** does not change total resistance when values are unchanged.

[FIGURE 4: Learning workflow — question → explanation → diagnosis → feedback → circuit — see `assets/fig_04_learning_workflow.mmd`]

[FIGURE 5: Screenshot S4 — initial prediction without meters — **capture required**]

[FIGURE 6: Screenshot S5 — explanation input and classification feedback — **capture required**]

[FIGURE 7: Screenshot S6 — meters showing 0.20 A after grading — **capture required**]

[FIGURE 8: Screenshot S7 — modified circuit 0.15 A — **capture required**]

\newpage

# System Architecture

[FIGURE 9: System architecture — browser, guest API, classifier, optional AI and account DB — see `assets/fig_09_system_architecture.mmd`]

*Figure 9. Solid arrows: primary guest diagnosis path and in-browser circuit math. Dashed arrows: signed-in persistence, optional external AI, and voice services when enabled—not part of the standard public guest demo.*

## Guest diagnosis path

1. Browser collects selected answer + free-text explanation.  
2. `fetch` posts JSON to **`/api/guest/diagnose`** (`api/guest/diagnose.mjs` → `lib/guest-handlers.mjs`).  
3. Server runs **`classifyLocally`** in `grading.mjs` (and may call optional cloud AI only when `PIP_EXTERNAL_AI` and API keys are enabled).  
4. Response JSON includes classification labels and metadata; client selects user-facing strings and circuit actions.

## Circuit calculations

`calculateCurrent` in `public/diagram.js` computes ideal DC series current. **No** server round-trip is required for meter display updates after component changes.

## Account path (signed-in)

Authentication and progress use **Turso/libSQL** on production configurations (`accounts.mjs`, `docs/process/VERCEL_PRODUCTION_ACCOUNTS.md`). This path is **separate** from guest diagnosis, which does not write explanations into the account database.

\newpage

# Explanation Classification

Pip’s demonstrated classifier is **deterministic**: regular-expression and keyword **patterns** grouped by misconception family. It is **not** trained on labeled data at runtime and should not be described as machine learning.

## Predict-stage categories (Series Circuits focus)

| Label | Meaning (simplified) | Example pattern idea |
|-------|---------------------|----------------------|
| `uses-current` | Current “used up” / less after first load | Phrases about using up or decreasing current along series path |
| `near-battery` | Current stronger near the battery | Comparative strength near cell/battery |
| `same-path` | Same current everywhere (correct physics) | Equality language along loop |
| `unclear` | Insufficient or conflicting evidence | Empty text, explore wording, multiple families hit |

**Open-stage** items (not the guest Series demo focus) include labels such as `open-no-current` for switch-open reasoning.

## Conflict and negation

If multiple families match, the classifier returns **`unclear`**. A negation window can block naive substring matches (`NEGATION_BEFORE_CLAIM` in `grading.mjs`).

[FIGURE 10: Classification decision flowchart — see `assets/fig_10_classifier_flow.mmd`]

When optional cloud AI is disabled—as on the audited guest deployment—the response `source` is **`local`**, indicating rule-based classification.

\newpage

# Circuit Simulation and Scientific Accuracy

The lesson models a **single ideal series loop** with one battery and two resistors. Wire resistance and component tolerances are not modeled.

## Formula

\[
I = \frac{V}{R_1 + R_2}
\]

With switch open, current is **0 A**.

## Measurement points

Ammeters **A** and **B** display the same scalar current when both are in the series path, consistent with Kirchhoff’s current law for a single loop.

[FIGURE 11: Annotated series circuit — initial and modified resistor values — see `assets/fig_11_series_circuit.svg`]

*Figure 11. Ideal series circuit used in the guest demo; numeric examples match browser tests.*

\newpage

# Development and Iteration

I am the **sole student developer** for Pip’s design, implementation oversight, testing, and verification. **Cursor** and **Codex** assisted with coding; **ChatGPT** assisted with drafting and review. I remain responsible for architectural decisions and final accuracy.

Development iterated in visible layers: event catalog and client UX; `grading.mjs` rule growth driven by failing synthetic cases; guest API routes for zero-friction demonstration; privacy/feature gating for external AI; and validation documents under `docs/validation/`.

[FIGURE 12: Development timeline from verified git milestones — see `assets/fig_12_dev_timeline.mmd`]

*Timeline dates must match `git log` at submission commit; placeholder diagram lists milestone types only until dates are finalized from log.*

\newpage

# Validation Methodology and Results

I separate **developer-known** suites from the **independent 30-case** set.

## Synthetic suites

| Suite | Cases | Role | Result at `0fbf9a7` |
|-------|-------|------|---------------------|
| Development benchmark | 44 | Pattern families during rule authoring | **44/44** match |
| Diagnostic holdout | 16 | Regression after changes; also wired in tests | **16/16** match |

The 16-case suite was **reused as automated regression tests**—it is not an untouched holdout after iteration.

## Independent 30-case review

External-style reviewer labels were fixed **before** scoring (`reviewer_labels_final_2026-12-20.csv`). On an earlier code snapshot (`01bd627`), the classifier scored **10/30** with widespread abstention. After documented rule work on the **same** 30 explanations, a **re-score at HEAD** yielded **27/30**. This improvement is **diagnostic**; it does **not** constitute a fresh independent evaluation.

## Automated tests

`npm test` runs **170** tests across unit and integration files under `tests/` (verified 2026-12-21 @ `1937c8e`). **Playwright** browser tests (`test:guest-nav`, `test:circuit-lab-ui`) are **separate** and are **not** included in the `npm test` count.

[FIGURE 13: Benchmark and test results — see `assets/fig_13_benchmark_results.mmd`]

\newpage

# Evaluation Limitations and Error Analysis

## Residual independent-set mismatches (HEAD re-score)

Three cases remained `unclear` while reviewer labels expected a specific family:

| ID | Reviewer label | Issue |
|----|----------------|-------|
| N002 | `same-path` | Hose/water **analogy** without explicit current equality wording |
| N005 | `near-battery` | “Right after the cell” wording without comparative strength patterns |
| N027 | `uses-current` | **Energy/load** phrasing without explicit “current used up” patterns |

These gaps inform future pattern policy (whether to map analogies or remain conservative).

## Human factors limits

- **One** student retrospective interview supports usability color, not generalization.  
- No controlled pre/post learning measurement.  
- Student reported rushing past reflection—product and classroom process both matter.

\newpage

# Safety, Privacy, and Technical Limitations

## Guest data flows

Guest users submit explanations to the **deployment server** for classification. I do **not** claim that no data leaves the device or that hosting providers keep no operational logs. Guest explanations are **not** stored in Pip’s **account database** path described for signed-in users.

## Signed-in data flows

Account creation stores username and password hashes and session identifiers; progress persistence uses configured **Turso/libSQL** (production) or local SQLite (development). See user-facing privacy materials in `public/privacy.js` and `docs/safety/PRIVACY_AND_SAFETY.md`.

## Optional external AI and voice

Cloud AI requires explicit enablement (`PIP_EXTERNAL_AI=enabled` and provider API keys). Voice/transcription features depend on separate capability flags; the audited **guest** config disabled AI and voice affordances.

[FIGURE 14: Guest vs signed-in data flow — see `assets/fig_14_privacy_data_flow.mmd`]

[FIGURE 14b: Screenshot S8 — privacy notice — **capture required**]

## Compliance

I do **not** claim COPPA or FERPA compliance. Schools adopting Pip would need their own policies.

\newpage

# Reflection and Lessons Learned

Building Pip showed that a **transparent rule engine** can be debugged, benchmarked, and improved iteration by iteration—valuable in a competition setting where incorrect AI-sounding explanations are risky. The student quote that the system *“caught the exact weird thing I was thinking”* suggests the core loop can surface hidden misconceptions, but the same student also *“just wanted to be done,”* highlighting motivation and pacing as real constraints.

Coach paraphrase themes and student feedback converged on vocabulary and **visual grounding**—areas where diagram-first labs help, but where I still owe clearer animations and plainer language.

\newpage

# Future Work and Conclusion

**Near term:** Expand pattern coverage (analogy and energy wording policies), capture production screenshots and video, verify deployment commit SHA against submission audit, and widen guest-accessible lessons where safe.

**Evaluation:** Run a structured small-n usability study distinct from post-use interview; hold out **fresh** labeled explanations before claiming generalization; optionally compare rule-only vs cloud AI under explicit opt-in.

**Conclusion:** Pip explores reasoning-first Science Olympiad practice with an auditable classifier and interactive Series Circuits demonstration. Evidence supports technical correctness of core flows and iterative synthetic validation—not yet causal learning outcomes.

[FIGURE 15: Evaluation and product roadmap priorities — see `assets/fig_15_roadmap.mmd`]

\newpage

# References and Acknowledgements

- Pip guest deployment: [https://pipscioly.vercel.app](https://pipscioly.vercel.app)  
- Public source code: [https://github.com/aksharabharath/scioly_app_psic](https://github.com/aksharabharath/scioly_app_psic) (audit commit `0fbf9a72adec13b9a88ffc46cce92bc471d2428d`)  
- Science Olympiad Division B event structure (national rules materials).  
- Development tools: Cursor, OpenAI Codex, ChatGPT (drafting/review).  
- **Team Leader:** Caroline Jeyadoss (registered Team Leader per student registration; not a software co-developer).  
- De-identified coach and student participants who permitted use of research findings in competition materials.

**Demonstration video:** [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs)

---

*End of manuscript draft 2. Figures marked as capture required remain placeholders until production screenshots are added.*