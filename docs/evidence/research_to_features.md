# Research-to-product traceability

**Last updated:** 2026-12-23 (Pacific) — S01–S07 timing and traceability boundaries.
**Current `origin/main` tip:** `1e7a035547f1609c56bf6e4443d5135bd94f83c1` (`Add PSIC submission Mermaid source diagrams`)
**Batch A.1 documentation clarification:** `75fa8e1922a43a25fad3e2b0dfdc145a97e27325`
**Repository commit cited for tests and benchmarks:** `1937c8e338ecad011c16cdd7098082c4a9d2b429` (reproducibility baseline—not the current GitHub tip)

Connects **literature-informed design**, **documented grading benchmarks**, and **implemented** Circuit Lab behavior. Does **not** claim classroom learning gains or real-student classifier accuracy.

Published papers in [literature_review.md](../research/literature_review.md) informed **design rationale** only; they do not validate Pip.

## Literature → implementation traceability

| Research concept | Research basis | Pip implementation | Evidence / limitation |
|------------------|----------------|--------------------|------------------------|
| **Self-explanation** | Chi et al. (1994) | `predict` stage requires free-text reasoning before compare-stage meters (`public/app.js`; guest Series flow) | Design rationale; **no** measured learning gains |
| **Formative assessment** | Black & Wiliam (1998) | Targeted feedback after `POST /api/guest/diagnose`; compare stage with meters | Guest Series demo; not MC grading for all 23 lessons |
| **Science misconceptions** | Pacaci et al. (2024); Zhang et al. (2026) | `classifyLocally` pattern families in `grading.mjs`; branching `say()` strings | Regex/keyword rules, not semantic understanding; synthetic suites |
| **Interactive investigation** | Black & Wiliam / Chi (compare to evidence) | `compare` stage + `calculateCurrent` (`public/diagram.js`) | Ideal series model; guest **Series** on production |
| **Uncertainty / abstention** | Shin et al. (2026) (parallel theme) | `unclear` when cues conflict (`grading.mjs`) | Deterministic abstention; synthetic benchmarks |
| **Iterative refinement** | Engineering practice | Wave-1 **10/30** first pass → rule changes → **27/30** re-score on **same** 30 synthetic examples; 44/44 and 16/16 **synthetic** suites | Re-score is **not** independent generalization |

## Classifier evaluation (single consistent description)

| Item | Description |
|------|-------------|
| Wave 1 texts | **30 developer-authored synthetic** student-style explanations (`N001`–`N030`) |
| Labels | **Human reviewer** locked labels **before** initial scoring (`reviewer_labels_final_2026-12-20.csv`) |
| Reviewer | Same Science Olympiad **coach** who participated in the qualitative interview (**2026-12-07**); labeling is a **separate task** from the interview paraphrase and does **not** use real student submissions |
| Initial result | **10/30** at grader snapshot `01bd627` (100% abstention on first pass) |
| Later result | **27/30** on the **same 30** examples after documented rule changes (re-score, **not** a new holdout) |
| Dev / diagnostic | **44/44** and **16/16** **synthetic developer-written** automated suites |
| Wave 2 | **35** synthetic; locked labels; **V1** eval **18/35** (not V2) |
| Wave 3 | **45** synthetic; **frozen V2** eval **19/45**; labels locked before one run |

Details: [classifier_evaluation.md](validation/classifier_evaluation.md), [accuracy_benchmark.md](accuracy_benchmark.md).

## Implemented — local Circuit Lab grading (`grading.mjs`)

| Engineering goal | Evidence | Status |
|------------------|----------|--------|
| Recognize common misconception labels conservatively | Development 44-case + diagnostic 16-case suites | **Regression-tested** |
| Reduce over-abstention on informal phrasing | Iteration-2 patterns + `grading-reviewed-regression-cases.mjs` | **Regression-tested** |
| Hold out reviewed synthetic set for coverage measurement | [Independent evaluation](../validation/independent_evaluation/) | **Documented** — 10/30 first pass; 27/30 re-score |
| Abstain when evidence conflicts | `unclear` policy; zero FP on expected-`unclear` in synthetic suites | **Verified in benchmarks** |

## Qualitative research (1 coach + 8 student interviews)

**Coach (December 7, 2026):** [COACH_INTERVIEW_METHODOLOGY.md](../research/COACH_INTERVIEW_METHODOLOGY.md), [COACH_INTERVIEW_FINDINGS.md](../research/COACH_INTERVIEW_FINDINGS.md). Retrospectively confirmed metadata; Wispr Flow text **not** audio-verified; public paraphrase only.

**Student — December 14, 2026 (separate; not S01–S07):** One post-use retrospective summarized as **themes only** in [Pip_PSIC_11page_Assembly.md](../psic_submission/Pip_PSIC_11page_Assembly.md) reference [3]. **Not** included in findings A–F below. Paraphrase in assembly; **not** pooled with the seven-student cohort.

**Students — S01–S07 (n = 7, post-use Circuit Lab):** [STUDENT_INTERVIEW_METHODOLOGY.md](../research/STUDENT_INTERVIEW_METHODOLOGY.md), [STUDENT_INTERVIEW_FINDINGS.md](../research/STUDENT_INTERVIEW_FINDINGS.md), [STUDENT_INTERVIEW_PROTOCOL.md](../research/STUDENT_INTERVIEW_PROTOCOL.md). This cohort used the **guest Series Circuits** flow before interviewing (15-question protocol). Responses were **AI-edited** for grammar/readability; public docs are **paraphrase**, not verbatim quotes. **No** measured learning gains; **not** classifier validation across events.

Participant inventory and permission detail: team-held / gitignored (`interview_inventory.md`).

Qualitative input describes **student-reported perceptions** only—not a formal usability study, efficacy trial, or proof that interviews **caused** specific commits. The **same coach** later performed **synthetic** Wave-1 label review (**2026-12-20**)—separate from all interviews.

### Qualitative research timeline (S01–S07 and related)

| When | What | Notes |
|------|------|--------|
| **2026-12-07** | Coach interview | Separate from S01–S07 ([COACH_INTERVIEW_*](../research/COACH_INTERVIEW_METHODOLOGY.md)) |
| **2026-12-14** | One student post-use interview (field date) | **Not** S01–S07; public themes **E-INT-03** / assembly [3] |
| **2026-12-14 17:45 PT** | Coach interview public docs in Git | Commit **`4293b82`** — `COACH_INTERVIEW_*` only (**not** Dec 14 student) |
| **2026-12-17 17:35 PT** | `claims_and_evidence.md` links **E-INT-03** → assembly [3] | Commit **`5f28f30`** (same commit documents S01–S07 pack) |
| **2026-12-22 23:08 PT** | `Pip_PSIC_11page_Assembly.md` (incl. ref **[3]**) first in Git | Commit **`358320f`** |
| **2026-12-20 ~13:56 PT** | Guest Series Circuit Lab shipped | Commit **`edf3281`** — prerequisite for S01–S07 activity; **not** a response to S01–S07 |
| **After 2026-12-20** | Seven post-use interviews (**S01–S07**) | Session dates and completion date **not** in available records |
| **2026-12-23** | A–F findings, methodology, protocol prepared | Public synthesis date only |
| **2026-12-23 ~08:52 / ~09:55 PT** | Circuit Lab engineering commits **`5633802`**, **`00ce01b`** | Aligned with some feedback themes (especially **D**); commit messages do **not** cite S01–S07 |

### S01–S07 themes → Pip areas (interpretive; excludes Dec 14 student)

**Read with care:** Several themes describe features students **already used** before interviews. Git history does **not** establish that S01–S07 interviews caused a given change unless separately documented.

| Theme | Student IDs | Student feedback (summary) | Implementation status | Evidence / notes |
|-------|-------------|------------------------------|----------------------|------------------|
| **A** — Interactive experimentation | S01, S02, S04, S05, S06, S07 | Praised changing resistors/switches and checking predictions | **Predated interviews** — core guest lab | `public/diagram.js`, guest flow in **`edf3281`** and earlier |
| **B** — Visual explanations | S01, S04, S06 | Wanted richer visuals beyond numbers | **Partial** — static diagram + meters; animations **future** | Guest UI predates interviews; fuller visuals = potential direction |
| **C** — Vocabulary / difficulty | S02, S03, S04, S07 | Too hard or too easy wording | **Partial** — fixed copy and MCQs; **no** adaptive engine | Catalog + guest prompts predate interviews; layered explanations = potential improvement |
| **D** — Feedback specificity | S01, S03, S05 | Generic or incomplete feedback; want follow-up | **Iterated 2026-12-23** — consistent with theme, causation **not** established | **`5633802`**, **`00ce01b`** (`lib/local-diagnose-feedback.mjs`, `grading.mjs`); earlier Dec 20 grading work was synthetic-driven |
| **E** — Input friction | S01, S02, S03 | Typing hard; interest in voice/choices | **Guest text-first predated interviews**; voice on **full server** before S01–S07 window | Do **not** imply guest voice was added because of S01–S07 |
| **F** — Challenge / real-world | S03, S05, S06, S07 | Want harder problems, more circuit layouts | **Partial** — transfer stage + catalog predated interviews; more guest scenarios **future** | Guest interact = Series only |

## Accuracy work

- [GRADING_BENCHMARK.md](../validation/GRADING_BENCHMARK.md)
- [accuracy_progress.md](accuracy_progress.md)
- [claims_and_evidence.md](claims_and_evidence.md)