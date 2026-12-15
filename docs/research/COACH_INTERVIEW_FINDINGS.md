# Coach interview — findings summary (public)

**Source:** One de-identified Science Olympiad coach, semi-structured interview (**December 7, 2026**; metadata retrospectively confirmed by the researcher).  
**Form:** Researcher summaries of **coach-reported observations** of students on teams they work with—not independently verified direct quotations.  
**Sample:** **n = 1**. Not representative of all coaches, teams, or Division B programs.

See [COACH_INTERVIEW_METHODOLOGY.md](COACH_INTERVIEW_METHODOLOGY.md) for methods, Wispr Flow transcription limits, and privacy boundaries. The **full transcript is not published** in this repository.

---

## How to read this document

- Each section summarizes **what the coach described** in one topic area.  
- **Gaps** mark topics the coach did **not** fully address.  
- **Design implications** are **researcher interpretations** for Pip planning—they are **not** findings that Pip already meets those needs or that the interview proved effectiveness.

---

## Q1 — Difficult events and topics

**What the response supports:** Physics- and laboratory-style events (including Circuit Lab, Optics, and Disease Detectives) were described as especially demanding because students must interpret diagrams and data, carry out multi-step calculations, and troubleshoot unfamiliar setups under time pressure—not only memorize definitions. Study-oriented events still require applying ideas to **novel scenarios** (examples given included anatomy- and earth-science-style topics).

**Gaps:** No prevalence data; no claim that all students struggle equally on every listed event.

---

## Q2 — Organization of preparation

**What the response supports:** Preparation organization varies by pair. Common patterns included dividing rules topics, building binders or cheat sheets, using past invitational tests, and using checklists among more organized students. The coach also described less experienced students sometimes emphasizing binder presentation over problem-solving practice.

**Gaps (explicit):** The coach **did not document how students check whether they understand the material** when practicing study-style events. This summary must **not** imply a verified self-check workflow.

---

## Q3 — Resources and coaching access

**What the response supports:** Students were said to rely heavily on past tests and teammates, plus YouTube and wiki-style guides. Textbooks were described as slow for daily practice but useful for deep work on weak spots. Coaches were said to focus on builds, rules interpretation, and activities, with **limited weekly contact** (often about once or twice per week).

**Gaps:** The coach emphasized **what resources are used** and **how often coaches meet students** more than a full inventory of **limitations of each resource type** (accuracy, depth, feedback quality, cost, etc.).

---

## Q4 — After incorrect practice answers

**What the response supports:** A recurring pattern was described: after a wrong answer, students check an answer key, briefly feel they understand, add corrected information to a binder, and move on. Without someone asking them to revisit **why** the first answer was wrong, the coach reported that underlying misconceptions may persist and reappear at later invitationals.

**Gaps:** Descriptive team-level observation only; no measured rate; not tied to a specific Pip session.

---

## Q5 — Memorization versus genuine understanding

**What the response supports:** The coach described probing understanding by **changing one variable** in a problem (for example switch configuration or resistor arrangement in a circuit context). Students who rely on memorized patterns were said to struggle when the setup changes; students with deeper understanding were said to explain what changed and why.

**Gaps:** Illustrative coaching practice; not a formal assessment protocol or scored outcomes.

---

## Q6 — Limits on individualized feedback

**What the response supports:** The coach described **capacity constraints**: on the order of fifteen students across twenty-three events, with only a few minutes per pair in a session. They indicated it is unrealistic to review every take-home practice test or provide one-on-one feedback every time a student is stuck during the season.

**Gaps (explicit):** The coach **did not specify what students typically do instead** when the coach is unavailable (substitutes, peers, parents, AI, etc.). Do **not** invent offline behaviors.

---

## Q7 — Newer versus experienced students

**What the response supports:** The coach described a gap between newer and more experienced members. Newer students were said to need structured foundations, vocabulary support, and help reading diagrams. Experienced students were said to benefit more from hard transfer questions, timed practice, and feedback on subtle misconceptions that affect competition placement.

**Gaps:** Experience bands described qualitatively; no roster or counts beyond Q6’s team-scale figures.

---

## Q8 — Concerns about AI-assisted learning

**What the response supports:** Concerns included **accuracy** (confident-sounding wrong explanations on specialized topics, units, and diagrams) and **over-reliance** (pasting whole practice tests into generative tools and skipping productive struggle, leaving students less prepared for unfamiliar competition problems).

**Gaps:** Norms on a specific team; not student-reported AI use in this interview.

---

## Q9 — Evidence needed to trust an AI practice tool

**What the response supports:** Before recommending a tool, the coach described wanting evidence that it can **identify misconceptions against an authored key** (rather than inventing labels), provide **step-by-step explanations** instead of answers alone, and perform on **new, previously unseen questions**. Tools that help **between coaching sessions** and save time diagnosing where pairs are stuck were described as potentially valuable **if** those criteria are met.

**Gaps:** These are **stated criteria**, not confirmation that Pip or any product satisfies them. The interview did **not** include hands-on evaluation of Pip.

---

## Thematic synthesis (coach only)

| Theme | Brief synthesis |
|-------|-----------------|
| **Reasoning beyond keys** | Wrong-answer routines may stop at the key unless someone probes the original mistake. |
| **Lab and diagram demand** | Physics- and lab-style events stress diagrams, multi-step work, and troubleshooting. |
| **Bandwidth** | Coach time per pair is limited relative to roster and event count. |
| **Transfer checks** | Changing one variable is used to test depth versus memorized patterns. |
| **Resource reality** | Past tests, peers, and online guides dominate; coach contact is periodic. |
| **AI skepticism** | Accuracy and shortcut risk matter for specialized SciOly content. |
| **Tool acceptance bar** | Misconception diagnosis, explanatory steps, and performance on fresh items matter for trust. |

These themes come from **one coach’s reported observations**. They are **not** validated by additional coaches or by student outcome data in this project.

---

## Design implications for Pip (interpretive — not established by the interview)

The table links coach themes to **possible** product directions. Implementation status remains in [research_to_features.md](../evidence/research_to_features.md) and application code. **None of this implies Pip is effective or complete.**

| Coach theme | Possible implication | Researcher note |
|-------------|---------------------|-----------------|
| Answer-key closure (Q4) | Ask for reasoning before revealing meters; target misconception families | Partially implemented on guest Series path |
| Bandwidth (Q3, Q6) | Async practice students can use between coach meetings | Guest demo exists; no time-savings study |
| Transfer / variants (Q5, Q7) | Transfer-style items and harder prompts for advanced learners | Catalog includes transfer MCQs; adaptive difficulty not proven |
| Authored key + steps (Q9) | Rule-based patterns tied to authored feedback; avoid answer-only reveals | Local classifier + scripted feedback; optional cloud separate |
| AI caution (Q8) | Conservative classification, disclosures, optional AI off on guest | Deployment-dependent; see privacy docs |
| Q2 gap (self-check) | Pip does **not** automatically document how teams self-check study events | Do not claim this interview verified self-check features |

---

## Relationship to other qualitative input

Pip also retained **one student post-use retrospective** (December 14, 2026; separate documentation in [research_to_features.md](../evidence/research_to_features.md)). Parallel themes (for example moving on after wrong answers) are **not** mutual validation—they reflect **one coach observing teams** and **one student reporting self**.

---

## What this interview does not establish

- Measured student learning gains or test score improvements  
- That Pip works in classrooms or for all Division B students  
- That findings generalize to **all elementary** Science Olympiad contexts  
- That the coach tested or approved Pip during the December 7 session  
- Classifier Wave 1–3 accuracy (synthetic labeling on **December 20, 2026**, is a **separate** task)

---

## Revision history

| Date | Change |
|------|--------|
| 2026-12-23 | Initial public findings summary from team-held Wispr Flow transcript and researcher-confirmed metadata; no verbatim transcript in repo |