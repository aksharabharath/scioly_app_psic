# Private Research Guide

## Purpose

This project separates **public research protocols** (safe to share in the repository) from **private research records** (identifying or sensitive materials that must stay local). Follow this guide so participant privacy is protected and the public repo does not contain consent forms, contact information, or raw field notes tied to real people.

## Public materials (may live in the repository)

These documents define *how* research is conducted. They contain no real participant data.

| Location | Contents |
|----------|----------|
| `docs/research/objective/` | Research question, target population, scope limits |
| `docs/research/interviews/*_interview_guide.md` | Interview scripts and interviewer instructions |
| `docs/research/interviews/*_notes_template.md` | Empty templates only (duplicated per interview, then filled privately) |
| `docs/research/interviews/evidence/` | **De-identified retained interview records** (verbatim or labeled paraphrase)—see `evidence/README.md` |
| `docs/research/PRIVATE_RESEARCH_GUIDE.md` | This file |

Future **de-identified** summaries may be added under `docs/research/` only when:

- No real names, direct quotes without permission, or identifiable combinations of details remain;
- Findings are described as participant-reported themes, not as universal facts; and
- The research team has reviewed the summary for re-identification risk.

## Private materials (must **not** be committed)

Store everything below in **`docs/research/private/`** on each researcher’s machine. This directory is listed in `.gitignore` and must not be pushed to a public remote.

| Type of record | Examples |
|----------------|----------|
| Completed field notes | Filled copies of student or coach notes templates |
| Consent and permission | Parent/guardian forms, school approval emails, signed acknowledgments |
| Scheduling and contact | Personal emails, phone numbers, addresses used only to arrange interviews |
| Identifiers | Real names linked to anonymous IDs, roster lists, team photos with captions |
| Recordings | Audio or video files (only if ever collected under a separate approved plan) |
| Raw exports | Spreadsheets mapping pseudonyms to real identities |

### Anonymous participant IDs

Use labels such as `S-001`, `S-002` (students) and `C-001` (coaches) in private notes. Keep any **ID lookup table** (pseudonym → real name) in `docs/research/private/` only, or in school-controlled storage if your organization requires it.

## Git and repository hygiene

1. Before `git add`, check that you are not staging paths under `docs/research/private/`.
2. Never place consent forms or identifying information in `docs/research/objective/`, `docs/research/interviews/`, or application code folders.
3. If sensitive data was committed by mistake, remove it from history per your team’s security process and rotate any exposed contact information as needed.

## Interviews involving minors

- Obtain **parent or guardian permission** and follow **school/team policies** before interviewing Division B students.
- **Do not require** audio or video recording.
- Tell participants that involvement is **voluntary** and that they may skip questions.
- Collect only background information volunteers choose to share and that you need for context.

## Quotations in public write-ups

- **Paraphrase** by default in shared documents.
- Use **short verbatim quotations** in public materials only when wording was captured accurately at the time of the interview **and** permission for that use is documented in private records.

## Sample size reminders

Suggested targets (e.g., 8–12 students, 3–5 coaches) are **informal planning figures**, not official Presidential Super Intelligence Challenge requirements.

## Related documents

- [Research question](objective/research_question.md)
- [Target population](objective/target_population.md)
- [Student interview guide](interviews/student_interview_guide.md)
- [Coach interview guide](interviews/coach_interview_guide.md)
- [Student notes template](interviews/student_notes_template.md)
- [Coach notes template](interviews/coach_notes_template.md)

## Revision history

| Date | Change |
|------|--------|
| 2026-12-17 | Initial private research guide created |