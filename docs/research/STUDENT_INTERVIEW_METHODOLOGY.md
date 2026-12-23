# Student post-use interviews — methodology (public summary)

**Project:** Pip · **2027 Presidential Science Challenge, Standard Track**  
**Last updated:** 2026-12-23 (findings/methodology synthesis in public repository—not interview session dates)

This document describes **seven** de-identified elementary-age students (**S01–S07**) who **used Pip’s Circuit Lab experience** and then participated in **post-use interviews**. Pip also has **one separate student post-use conversation on December 14, 2026** (documented in submission assembly reference [3]); that participant is **not** included in S01–S07. **Eight student interviews** and **one coach interview** exist in the overall research record. This file covers **only the seven-student cohort**. It does **not** prove learning gains, classifier accuracy on real student writing, or that Pip is effective for all Science Olympiad learners.

---

## Purpose

The interviews collected **student-reported perceptions** after hands-on use of the **guest Series Circuits** flow: predicting current, writing explanations, receiving Pip feedback, and changing resistors or switches while observing calculated meter values.

Goals for the project included understanding:

- What students found helpful or confusing in Circuit Lab.
- Whether explanation and feedback language matched their experience level.
- How students used the interactive simulation when answers were right or wrong.
- What they would change before practicing again.

These sessions were **look-back conversations**, not think-aloud usability tests and not timed learning assessments.

---

## Participants (n = 7)

Public documentation uses anonymized IDs only. No names, schools, teams, or contact information appear in this repository.

| ID | Grade | Broad experience (as described for analysis) |
|----|------:|-----------------------------------------------|
| S01 | 5 | First-year event partner |
| S02 | 4 | Beginner |
| S03 | 6 | Experienced competitor |
| S04 | 3 | Brand-new to circuits |
| S05 | 5 | Prefers coach or partner support |
| S06 | 4 | Visual-spatial learner |
| S07 | 5 | Fast finisher |

**Sample limits:** Seven students; convenience sample tied to the project’s testing context; **not** representative of all elementary Science Olympiad Division B students or all Pip features.

---

## Activity context (Circuit Lab only)

All seven students **tested Pip’s Circuit Lab (series circuits) experience** before interviewing. In that flow, Pip:

- Asks for a **prediction** and **free-text explanation** before compare-stage meters appear.
- Sends explanations to the deployment for **deterministic, rule-based** pattern matching (`grading.mjs`)—a transparent expert system, **not** machine learning trained on student data.
- Shows **ammeter readings** computed in the browser for an ideal series model: **I = V / (R₁ + R₂)** when two resistors are in series.
- Lets learners **change resistor values** and **switch configurations** and observe updated calculations.

**Do not infer** from this cohort that students evaluated the full **23-event** catalog, other interactives, accounts, voice, or optional cloud AI—unless a future document states that explicitly.

---

## Interview format

| Element | Description |
|---------|-------------|
| **Timing** | **After** guest **Series Circuits** Circuit Lab use (post-use), not during first exposure |
| **Structure** | Semi-structured; **15 questions** in five areas (see [STUDENT_INTERVIEW_PROTOCOL.md](STUDENT_INTERVIEW_PROTOCOL.md)) |
| **Focus** | Subjective experience, not scored performance |

### Timing constraint (available evidence)

Because all seven students used the **guest Series Circuits** flow before interviewing, these sessions **could not have occurred before** that experience was usable in the product. The guest Series Circuit Lab path was shipped in commit **`edf3281`** on **December 20, 2026** (approximately 13:56 Pacific). **Individual calendar dates** for **S01–S07**, the **order** of sessions, and the **date all seven interviews were complete** are **not recorded** in materials available in this repository. Do **not** infer that all seven occurred on December 20, 21, or 22.

Public paraphrased findings A–F were **prepared for this repository on December 23, 2026** ([STUDENT_INTERVIEW_FINDINGS.md](STUDENT_INTERVIEW_FINDINGS.md)). That date is **documentation/synthesis**, not proof of when fieldwork ended.

The **December 14, 2026** student post-use conversation is a **separate** eighth student documented publicly as **E-INT-03** in [claims_and_evidence.md](../evidence/claims_and_evidence.md) and submission assembly reference **[3]**—**not** part of S01–S07 and **not** in commit **`4293b82`**. Coach interview public documentation (`COACH_INTERVIEW_*.md`) entered Git only in **`4293b82`** (Git author and committer **2026-12-14 17:45 Pacific**).

### Metadata not published here

The following were **not supplied** for inclusion in this public methodology write-up. This repository **does not** state dates, durations, in-person vs remote setting, audio/video capture method, or consent documentation for the seven sessions:

- Per-session **calendar dates** for **S01–S07** and the **completion date** for all seven (the **December 14, 2026** student interview is a **separate eighth** student, documented outside this cohort).
- **Session length** for each interview.
- **Supervision** details (guardian presence, school policy references).
- **Raw transcripts** or recordings.

Permission and inventory detail remain **team-held** per [PRIVATE_RESEARCH_GUIDE.md](PRIVATE_RESEARCH_GUIDE.md) (`interview_inventory.md` is gitignored).

---

## Documentation and wording boundaries

| Step | Public status |
|------|----------------|
| Student responses captured for analysis | Team-held source material |
| Responses **edited with AI** for grammar and readability | Disclosed |
| Published findings | **Paraphrased summaries** in [STUDENT_INTERVIEW_FINDINGS.md](STUDENT_INTERVIEW_FINDINGS.md) |
| Polished interview text treated as verbatim quotation | **Not allowed** in public docs |

Students’ underlying intent was to reflect what they said; edited text must **not** be quoted as exact speech. Public materials use **no quotation marks** for student responses.

---

## Relationship to other qualitative work

| Activity | Relationship |
|----------|----------------|
| [Coach interview](COACH_INTERVIEW_METHODOLOGY.md) (**December 7, 2026**) | Separate participant, separate purpose (team preparation practices, not Pip post-use) |
| Synthetic classifier waves | **Not** student interviews; do not count toward n=7 |
| Coach **December 20, 2026** label lock | Synthetic text review only |

---

## Ethics and privacy (public boundary)

- Use **S01–S07** only in public artifacts.
- Do not publish full responses, names, or identifying narratives.
- Parent or guardian permission and school or team policies are handled outside this git repository.

---

## What this methodology does not establish

- Measured learning gains, pre/post scores, or transfer tasks
- That all seven students improved understanding or retained concepts
- Classifier validation across Division B events or authentic unseen writing at scale
- That Pip is classroom-ready or efficacy-proven

---

## Related documents

| Document | Role |
|----------|------|
| [STUDENT_INTERVIEW_FINDINGS.md](STUDENT_INTERVIEW_FINDINGS.md) | Thematic summaries and design implications |
| [STUDENT_INTERVIEW_PROTOCOL.md](STUDENT_INTERVIEW_PROTOCOL.md) | Fifteen interview questions |
| [research_to_features.md](../evidence/research_to_features.md) | Links themes to implementation areas |