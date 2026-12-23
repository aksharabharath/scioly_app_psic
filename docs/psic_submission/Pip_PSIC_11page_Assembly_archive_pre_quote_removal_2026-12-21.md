---
title: ""
fontsize: 12pt
geometry: margin=1in
mainfont: "Helvetica"
---

<!-- EXPORT: Set body, table, and caption text to 12 pt minimum. Do not shrink to fit. -->

<div style="text-align: center; margin-top: 2in;">

# Pip: Reasoning-First Science Olympiad Practice

**2027 Presidential SI Challenge — Standard Track (Student)**

<br><br>

**Team member:** Akshara Bharath  
American High School · Grade 10

<br>

**Team Leader:** Caroline Jeyadoss  
American High School

<br><br>

**Demonstration video (public, no password):**  
**[https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs)**

<br><br>

*Submission build aligned to repository commit `1937c8e338ecad011c16cdd7098082c4a9d2b429`.*

</div>

\newpage

# 1. Summary

Science Olympiad Division B students often practice with items that show **whether** an answer is correct but not **why** a specific wrong answer was chosen. Two learners can pick the same incorrect option for different reasons; useful feedback must target the reasoning, not only the letter choice.

**Pip** is a browser-based practice platform I built for Division B preparation. It asks learners to explain their thinking, classifies explanations with a **deterministic, rule-based expert system** using **text-pattern matching** in `grading.mjs`—**not machine learning**—and connects interpretations to feedback plus an interactive lab experience. The public **guest demonstration** at [https://pipscioly.vercel.app](https://pipscioly.vercel.app) runs this loop for the **Series Circuits** lesson. Guests may **browse** all **23** Division B lesson stubs but interact without an account **only** on Series Circuits.

**Who benefits:** students practicing between limited coach contact hours, especially on lab-style events that reward transfer rather than memorized keys.

**How SI helps:** Pip can optionally call cloud language models when a deployment explicitly enables them; production reported **`aiAvailable: false`** in a **configuration spot-check only**—the **live deployment commit SHA was not independently verified** against repository commit `1937c8e338ecad011c16cdd7098082c4a9d2b429`. The demonstrated path relies on **auditable local rules** plus in-browser circuit simulation—appropriate when predictable, testable behavior matters more than open-ended model text.

**Methods and platforms:** static web client on Vercel; guest classification via `POST /api/guest/diagnose`; signed-in progress on **Turso/libSQL** or local SQLite (separate from guest diagnoses). I used **Cursor**, **Codex**, and **ChatGPT** for coding and drafting assistance. The repository includes an **optional Fireworks/DeepSeek** classification path when operators explicitly enable external AI (`PIP_EXTERNAL_AI` and provider keys); that path was **not** used for the documented public guest demonstration. I did **not** use generative tools to create Pip character artwork or to record the demonstration video. I verified science, rules, and submission claims.

**Understanding responsible SI use.** Building Pip deepened my judgment about **when not to default to generative AI**: public guest users need conservative classification, clear data notices, and fallback rules I can test. I **gate** optional cloud models behind explicit flags, **verify** outputs with synthetic suites and code review rather than trusting fluent text, and **state limits** honestly (small qualitative samples, re-scored benchmarks, no learning-gain claims). Guest explanations are sent to the deployment API for classification—they do **not** stay entirely on-device. I do **not** claim COPPA/FERPA compliance.

**Evidence (distinct types):** (1) **Qualitative research**—one de-identified **coach** interview on **7 December 2026** (researcher paraphrase; the **same coach** later locked Wave-1 classifier labels on **developer-authored synthetic** text, **not** student answers) and one **student post-use retrospective** on **14 December 2026** (verbatim quotes—**permission scope for GitHub / ORISE / video awaits confirmation**; student is **not** the developer’s sibling; **not** a think-aloud study or efficacy trial). The elementary principal interview is **not** retained project evidence. (2) **Synthetic benchmarks**—44/44 **synthetic** development cases, 16/16 **synthetic** diagnostic regression cases, and a **reviewer-labeled 30-example synthetic set** (labels locked 2026-12-20): **10/30** at grader snapshot `01bd627`, then **27/30** on a **re-score of the same 30 examples** after rule iteration (**not** a holdout or classroom validation). Wave 2 (**35** candidates) is **pending** independent labeling—no accuracy (§3.3). (3) **170** automated tests passing via `npm test` at repository commit `1937c8e338ecad011c16cdd7098082c4a9d2b429` (2026-12-21; Playwright browser tests counted separately). I do **not** claim measured learning gains or classroom-scale efficacy from **n=2** qualitative participants.

\newpage

# 2. Objective and Problem

Division B Science Olympiad spans study-heavy and hands-on events that reward **transfer** to unfamiliar scenarios. When students miss a practice question, a common workflow is to read the official answer, update a binder, and continue. That helps for missing facts but fails when the gap is a **stable misconception**—for example, treating current as something “used up” along a series path.

In **one** de-identified coach interview (researcher paraphrase), the coach described that after wrong answers some students check the key, say they understand, and move on unless someone asks, **“Why was your first answer wrong?”** That **same coach** also described limited weekly contact across many students and events, making individualized reasoning review difficult—not a claim about every Science Olympiad team.

Multiple-choice scoring treats every selection of option B alike. Pip’s design question is:

> **How can a digital practice tool elicit student reasoning and respond with feedback matched to the misconception, not only to correctness?**

**Preliminary research (not representative).** I conducted two qualitative activities: the **coach** interview above (**paraphrase only** in retained records) and one **student** retrospective on **14 December 2026** after using Pip. From the coach paraphrase: lab and physics events need diagram and multi-step reasoning; coaches want tools that **catch misconceptions**, explain steps, and help between sessions. The student reported (verbatim): *“I didn't really go back and figure out why because I just wanted to be done.”* The student also indicated that **some vocabulary felt too advanced** and asked for **more visual explanations** of circuit behavior (paraphrased from interview themes). These findings reinforced requirements to require explanations, keep conservative classification when wording is ambiguous, and improve visuals for abstract concepts.

![Figure 1. Identical selected answers can imply different instructional responses when free-text explanations differ.](assets/fig_01_same_answer_different_reasoning.png)

*Figure 1. Same selected answer, different reasoning—conceptual comparison motivating explanation-first design.*

\newpage

# 3. The Solution

**Pip** combines a **static web client** with **serverless API routes** on Vercel and optional local full-stack development. The core loop is: **question → student explanation → classification → misconception-aligned feedback → practice manipulation** (for Series Circuits, interactive meters and resistor changes).

**Why this approach.** During design I **considered** correctness-only multiple-choice practice and unconstrained AI tutors as alternatives; I did **not** run a controlled experiment comparing those systems to Pip. Answer keys alone do not diagnose misconceptions. Open-ended models can sound authoritative when wrong—a concern the interviewed coach raised in paraphrase themes. Pip’s **rule-based expert system** (`grading.mjs`) is transparent, version-controlled, and covered by automated tests; optional cloud AI remains **gated** behind explicit environment flags (`PIP_EXTERNAL_AI` and provider keys per repository documentation).

**SI creativity.** The demonstrated guest path is **not** machine learning. It pairs authored **text-pattern policies** with an **interactive simulation** (`diagram.js`) that grounds feedback in measurable circuit values.

**Scope (source verified at documentation reconciliation, 2026-12-21).** Pip’s catalog lists **23** Division B event-aligned lessons in `public/olympiad.js`. The **full application** on the local server includes interactive **Series Circuits** and **Switches** investigations; the **public guest demonstration** supports **Series Circuits only** (`predict` → `compare` → optional `transfer` → recap). **Guest mode** is **text-only** on the public path: browse the catalog, acknowledge a notice, then auto-start Series Circuits—no hosted voice for guests. Production may show **Sign in** and account APIs on the same host; guest explanations still POST to `/api/guest/diagnose`. At submission commit `1937c8e338ecad011c16cdd7098082c4a9d2b429`, the **guest handler** does **not** write diagnoses into Pip’s **account database** path—**production persistence was not independently verified** beyond a limited configuration spot-check. **Signed-in** users access broader lessons with progress on **Turso/SQLite**, separate from guest diagnoses.

**Demonstration deployment:** [https://pipscioly.vercel.app](https://pipscioly.vercel.app). Public source: [https://github.com/aksharabharath/scioly_app_psic](https://github.com/aksharabharath/scioly_app_psic). Limited guest spotcheck (2026-12-21): `docs/evidence/validation/production_spotcheck_2026-12-21.md` (deployed Git SHA **not** independently verified).

![Figure 2. Twenty-three-lesson Division B catalog; guest interactive access is Series Circuits only.](assets/fig_03_platform_scope.png)

*Figure 2. Platform scope—full catalog browse for guests; interactive guest path limited to Series Circuits.*

\newpage

## 3.1 System Architecture and SI Methods

**Guest diagnosis (solid path).** The browser collects the selected answer and free-text explanation, then `POST`s JSON to **`/api/guest/diagnose`** (`api/guest/diagnose.mjs` → `lib/guest-handlers.mjs`). The server runs **`classifyLocally`** in `grading.mjs`. When optional external AI is disabled in code—and consistent with a **2026-12-21** production **configuration spot-check** reporting `aiAvailable: false`, though the **live deployment commit was not verified**—the guest handler returns JSON with **`source: "local"`**. The client renders user-facing feedback strings and circuit actions. **Ammeter readings** are computed in the browser by `calculateCurrent` in `public/diagram.js`; meter updates after resistor changes do **not** require a server round-trip.

**Signed-in and optional services (dashed in Figure 3).** Accounts, sessions, and lesson progress use **Turso/libSQL** in production configurations. Optional **Fireworks/DeepSeek** language calls and voice/transcription features exist behind separate capability flags; they are **not** part of the standard public guest demo.

**Classifier (rule-based expert system; not machine learning).** `classifyLocally` applies normalized text against regex/keyword pattern families for Series predict-stage labels: `uses-current` (current “used up”), `near-battery` (stronger near the cell), `same-path` (equal current in a loop), and `open-no-current` on the open stage; **`unclear`** when text is empty, at the explore stage, when **no** family matches, or when **more than one family matches** (`grading.mjs`). Pattern matching uses `matchesAny`, which checks sentence-local **negation** via `NEGATION_BEFORE_CLAIM` so a negated phrase in the same sentence does not count as a positive hit. This is authored expert-system logic—**not** training on labeled data at runtime.

<!-- PAGE 3.1 EXPORT LAYOUT: Figures 3–4 side-by-side at ~48% line width each (≥12 pt captions). Re-rendered PNGs are wide-format (~784 px); do not scale body text below 12 pt. In Word: two columns or 48% width per image on one row. -->

::: {layout-ncols=2}

![Figure 3. Guest diagnosis path and in-browser circuit math; dashed lines are optional AI, voice, and signed-in Turso.](assets/fig_09_system_architecture.png){width=100%}

![Figure 4. classifyLocally: normalize text, stage-specific pattern match with negation, return label or unclear on zero or conflicting matches.](assets/fig_10_classifier_flow.png){width=100%}

:::

*Figure 3. System architecture—solid guest path (browser ↔ `classifyLocally`); dashed optional cloud, voice, and accounts.*

*Figure 4. Classification decision flow—conservative `unclear` on ambiguity or conflict (open vs predict stage detail in text above).*

\newpage

## 3.2 Demonstration and Learning Experience

The guest **Series Circuits** lesson in `public/app.js` stages learning as **predict → compare → switch**:

1. **Predict** — Current-prediction question **before** ammeters appear on the initial screen.  
2. **Compare** — Learner submits a free-text explanation; `POST /api/guest/diagnose` classifies it; feedback appears and **ammeters display** browser-computed readings.  
3. **Switch** — Learner changes a resistor to observe updated readings.

**Worked example (guest demo).** Submission text: *“A, because the resistor uses up some current.”* The server labels this **`uses-current`** under local rules and returns Pip feedback challenging the “used up” model—without claiming efficacy from a single example.

**Science model.** Ideal single-loop series: \(I = V / (R_1 + R_2)\) (see References for the OpenStax series-circuits reference used in the repository). With **6 V** and **10 Ω + 20 Ω**, total resistance **30 Ω** → **0.20 A** at both meters **A** and **B**. Changing the second resistor to **30 Ω** (40 Ω total) → **0.15 A**. Swapping equal resistors does not change total R. Switch open → **0 A**. Wire resistance is not modeled.

| Configuration | Battery | Resistors | Current (A & B) |
|---------------|---------|-----------|-----------------|
| Initial | 6 V | 10 Ω + 20 Ω | **0.20** |
| Modified | 6 V | 10 Ω + 30 Ω | **0.15** |

![Figure 5. Learning workflow from question through explanation, diagnosis, feedback, and circuit interaction.](assets/fig_04_learning_workflow.png)

*Figure 5. Series Circuits guest workflow—staged predict, compare, and switch.*

![Figure 6. Production guest screen: explanation input, `uses-current` feedback, and ammeters at 0.20 A (pipscioly.vercel.app).](assets/screenshots/s05_explanation_feedback.png)

*Figure 6. Screenshot—explanation classification with meter readings after grading. Guest mode hides voice-input controls; the spot-checked guest configuration reports `ttsAvailable: false` (text-first demo).*

\newpage

## 3.3 Testing and Validation

I separate **synthetic developer suites**, the **reviewer-labeled 30-example synthetic set**, **automated tests**, and **student research**—the first three address classifier and test correctness; interviews provide **usability evidence**, not benchmark accuracy.

**Synthetic suites (at submission commit `1937c8e338ecad011c16cdd7098082c4a9d2b429`).**

| Suite | Cases | Role | Result |
|-------|------:|------|--------|
| Development benchmark | 44 | Pattern families during rule authoring | **44/44** |
| Diagnostic regression | 16 | Regression wired in tests | **16/16** |

The 16-case suite was **reused as automated regression**—not an untouched holdout after iteration.

**Reviewer-labeled 30-example synthetic set.** Human reviewer labels were fixed before scoring (`reviewer_labels_final_2026-12-20.csv`). On snapshot `01bd627`, the classifier scored **10/30** on those examples, with widespread `unclear` abstention. After documented rule work, a **re-score at submission commit `1937c8e338ecad011c16cdd7098082c4a9d2b429`** on the **same 30 examples** yielded **27/30**. The second score is a **re-score**, **not** an independent holdout or fresh unseen set.

**Residual mismatches (27/30 at submission commit):** **N002** (`same-path` expected)—hose/water **analogy** without explicit equality wording; **N005** (`near-battery`)—“right after the cell” without comparative strength patterns; **N027** (`uses-current`)—**energy/load** phrasing without “current used up” patterns. These inform future pattern policy (map analogies vs stay conservative).

**Wave 2 candidates.** Thirty-five additional synthetic explanations (`I2-001`–`I2-035` in `docs/evidence/validation/independent_eval_wave2_candidates.csv`) are **pending** independent reviewer labeling—**no** accuracy is reported at submission commit.

**Automated tests.** `npm test` (`node --test tests/`) reports **170** passing unit/integration tests at commit `1937c8e338ecad011c16cdd7098082c4a9d2b429` (2026-12-21). **Playwright** guest-navigation and circuit-lab UI commands are **separate** and **not** included in 170.

**Student research ≠ synthetic accuracy.** The **14 December 2026** retrospective supports that feedback can feel relevant (verbatim: *“caught the exact weird thing I was thinking.”*) but provides **no** pre/post learning measurement or generalization claim.

![Figure 7. Synthetic benchmark and automated test results at submission commit (reviewer-labeled 30-example set: 10/30 then 27/30 re-score on the same examples).](assets/fig_13_benchmark_results.png)

*Figure 7. Validation summary—developer suites, re-scored reviewer-labeled 30-example synthetic set, and `npm test` count.*

\newpage

# 4. Safety, Limitations, and Error Analysis

## Safety (ORISE)

**Physical safety** is not applicable to this software-only project. **Emotional safety:** Pip avoids shaming language; guest copy explains that explanations are processed server-side; learners should not enter personal information in free-text fields. **Data security:** guest explanations are transmitted to the **Vercel deployment** for classification; I do **not** claim zero logging by the host. At submission commit, guest diagnoses are **not** written into Pip’s **account database** path used for signed-in progress (**Turso/libSQL** or local SQLite) in repository code—**production persistence was not independently verified**. Optional cloud AI and voice require explicit enablement and were **off** in the **2026-12-21** guest **configuration spot-check** (`aiAvailable: false`). I do **not** claim COPPA or FERPA compliance—schools would need their own policies.

![Figure 8. Guest privacy notice—Section A (hosted deployment; not on-device-only processing).](assets/screenshots/s08_privacy_dialog.png)

*Figure 8. Production privacy dialog—Section A guest Circuit Lab notice (full text as displayed).*

## Limitations and error analysis

| Limit | Implication |
|-------|-------------|
| **n=1** student retrospective + **n=1** coach paraphrase | Themes only; not efficacy or representativeness |
| Coach interview **2026-12-07** (team-confirmed) | Still **n=1** paraphrase; not all teams |
| **27/30** is **re-score** on same 30 examples, not new holdout | Reported accuracy is diagnostic, not generalization |
| Pattern gaps (N002, N005, N027) | Analogies and energy wording abstain or miss |
| Student rushed reflection | Product and classroom process both matter |
| **Production Git SHA** vs `1937c8e` | Deploy commit **not verified**; `aiAvailable: false` was a **configuration spot-check only** (2026-12-21), not proof the live site runs submission commit `1937c8e338ecad011c16cdd7098082c4a9d2b429` |

**Deployment honesty.** Features visible locally may differ from production accounts configuration; submission claims follow repository evidence at `1937c8e338ecad011c16cdd7098082c4a9d2b429` plus documented production spot-checks—not equated to the live deployment commit.

\newpage

# 5. Learning Achievements and Reflection

## Roles and responsibilities

**Akshara Bharath (student):** sole software developer for Pip’s design, implementation oversight, synthetic validation, and verification of scientific claims. I owned the event catalog client, guest API integration, `grading.mjs` rule growth, circuit lab UX, privacy copy, and competition documentation.

**Team Leader support:** Caroline Jeyadoss supported the project through registration and administrative coordination, contributed to the testing process, and provided guidance on conducting student interviews. Software development and project implementation were independently carried out by the student.

## What I learned

Building Pip showed that a **transparent rule-based expert system** can be debugged and improved case by case—valuable when incorrect AI-sounding explanations are risky. I learned to separate **guest** and **signed-in** data paths, gate optional cloud AI, and write tests that fail when pattern policies regress. Circuit simulation grounded abstract feedback in numbers students could check on meters.

## Challenges

Iterating `grading.mjs` without overfitting phrasing was genuinely hard—gains on the **same 30** reviewer-labeled examples prove iteration, not unseen generalization. Guest UX required clear notices for text-only mode and conservative `unclear` labels. The interviewed student found **some vocabulary too advanced** and requested **more visual explanations**—pushing me toward simpler copy and richer visuals (still in progress).

## Verifying SI outputs

For the guest demo, I relied on repository **`classifyLocally`** behavior and documented **`source: local`** responses, synthetic suites (44/44, 16/16), the **reviewer-labeled 30-example synthetic set** (10/30 → 27/30 re-score), manual walkthroughs of Series flows, and a **2026-12-21** production **configuration spot-check** (`aiAvailable: false`)—**not** independent proof that production runs submission commit `1937c8e338ecad011c16cdd7098082c4a9d2b429`. I did **not** treat model text as ground truth.

## Research conducted

One de-identified coach interview (paraphrase) and one student retrospective (**14 December 2026**). The student noted (verbatim): *“It actually caught the exact weird thing I was thinking.”* That supports relevance of the feedback loop; it does **not** prove learning outcomes.

## Reflection on responsible SI use

Defaulting to auditable rules for a public guest demo aligns with the interviewed coach’s need for predictable behavior. Where I used AI assistants for code and drafting, I remained responsible for final accuracy—especially for circuit physics and competition claims.

\newpage

# 6. Next Steps and Feasibility

**If given three more weeks:** tighten pattern policy for **N002/N005/N027**; assemble a **fresh holdout** labeled set before any new accuracy claim; run a structured small-n usability protocol distinct from the retrospective interview; complete the demonstration **video** showing (**1**) the **predict** step **before** ammeters appear, then (**2**) a **resistor change** that updates loop current to about **0.15 A**; verify production deployment Git SHA against `1937c8e338ecad011c16cdd7098082c4a9d2b429` or document deltas.

**If advancing to regional competition:** broaden guest-safe interactive lessons where classification policies exist; pursue an opt-in study comparing rule-only vs cloud AI only with appropriate **school or institutional review**, **parent/guardian permission**, and **student assent**; expand visuals for circuit behavior per student feedback; keep distinguishing **synthetic** benchmarks from **learning-outcome** research.

**Deployability.** Pip already runs as a static client plus Vercel serverless routes with optional Turso for accounts. Turning the idea into a school-ready tool would require institutional privacy review, configuration of accounts, and coach onboarding—not only more features.

**Viability.** The guest Series Circuits loop is **live** and technically validated by tests and synthetic suites. **Pedagogical efficacy** is **not** proven. Full viability would need fresh labeled evaluation and learning measures beyond **n=2** qualitative inputs. The companion **video** (max 4 minutes) demonstrates feasibility and narrative elements omitted here for space—landing flow, catalog browse, guest notice, and extended demo clicks.

\newpage

# 7. References and Acknowledgements

**Project and code**

- Pip guest deployment: [https://pipscioly.vercel.app](https://pipscioly.vercel.app)  
- Source repository: [https://github.com/aksharabharath/scioly_app_psic](https://github.com/aksharabharath/scioly_app_psic) — submission commit `1937c8e338ecad011c16cdd7098082c4a9d2b429`  
- Science Olympiad Division B events (2027): [https://www.soinc.org/events/2027-division-b-events](https://www.soinc.org/events/2027-division-b-events)  

**Challenge requirements**

- Presidential SI Challenge submission requirements: [https://orise.orau.gov/si-challenge/complete-the-challenge/requirements.html](https://orise.orau.gov/si-challenge/complete-the-challenge/requirements.html)

**Development and preparation tools**

- Cursor, OpenAI Codex, ChatGPT (coding, drafting, and review assistance); optional Fireworks/DeepSeek path in codebase when operators enable external AI (not used for the documented guest demo)
- Series-circuit reference: [OpenStax Physics, Ch. 19.2](https://openstax.org/books/physics/pages/19-2-series-circuits) (cited in repository README)

**People**

- **Caroline Jeyadoss**, American High School — Team Leader (registration, testing coordination, interview guidance)  
- De-identified Science Olympiad coach (**2026-12-07** interview) and student participant (**2026-12-14** retrospective); competition-use scope for findings is documented in team-held materials—**student verbatim quote reuse in public materials awaits Akshara confirmation**

**Demonstration video (public, no password):** [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs)

---

*End of 11-page assembly manuscript. Export with ≥12 pt body and captions; verify page count in PDF preview before upload.*