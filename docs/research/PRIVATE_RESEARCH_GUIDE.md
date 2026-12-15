# Private Research Guide

## Purpose

Pip separates **public technical documentation** in this repository from **private research and competition materials** on your machine. Follow this guide so participant privacy is protected and the public Git remote does not contain consent forms, contact information, raw field notes, or submission-only narratives tied to real people.

## Where private materials live

| Location | Contents |
|----------|----------|
| **`~/scioly-pip/PSIC_Private/`** | PSIC submission docs, interview records, findings, process reflections, evidence indexes (see `SOURCE_REPOSITORY_NOTE.md` in that folder) |
| **`docs/research/private/`** (this repo, gitignored) | Per-machine sensitive notes, consent artifacts, ID lookup tables, scheduling contact details |

Do **not** commit paths listed in `.gitignore` under `docs/submission/`, `docs/research/objective/`, `docs/research/findings/`, `docs/research/interviews/`, or the private `docs/evidence/` and `docs/process/` files named in `.gitignore`.

## Public materials (may live in this repository)

| Location | Contents |
|----------|----------|
| `docs/safety/` | Privacy, deployment verification, security audits for operators |
| `docs/validation/` | Synthetic grading benchmark methodology and independent evaluation |
| `docs/evidence/accuracy_*.md`, `testing_summary.md`, `research_to_features.md`, `safety_and_privacy_summary.md` | Technical evidence summaries (no participant data) |
| `docs/process/VERCEL_*.md`, `TESTING_AND_ITERATION.md` | Runbooks and test iteration notes |
| `docs/PSIC_*.md` and linked judge evidence summaries | Paraphrased rubric-oriented documentation (no transcripts or identifiers) |
| `docs/research/README.md`, `COACH_INTERVIEW_*.md`, `literature_review.md` | Public research index, coach interview methods/findings (no Wispr transcript), literature |
| This file | Policy for contributors |

## Private materials (must not be committed)

Store everything below in **`PSIC_Private/`** or **`docs/research/private/`**:

| Type of record | Examples |
|----------------|----------|
| Completed field notes | Filled copies of student or coach notes templates |
| Consent and permission | Parent/guardian forms, school approval emails, signed acknowledgments |
| Scheduling and contact | Personal emails, phone numbers, addresses used only to arrange interviews |
| Identifiers | Real names linked to anonymous IDs, roster lists, team photos with captions |
| Recordings | Audio or video files |
| Raw exports | Spreadsheets mapping pseudonyms to real identities |
| Interview transcripts / verbatim quotes | De-identified records used for competition submission |
| ORISE submission PDFs/HTML, demo and video scripts, internal audit drafts | `PSIC_Private/` submission workspace—not the public `docs/PSIC_*.md` evidence overviews |

### Anonymous participant IDs

Use labels such as `S-001`, `S-002` (students) and `C-001` (coaches) in private notes. Keep any **ID lookup table** only under `docs/research/private/` or school-controlled storage.

## Git hygiene

1. Before `git add`, confirm you are not staging gitignored research or submission paths.
2. Never place consent forms or identifying information in application code or public `docs/`.
3. If sensitive data was committed in the past, it may still exist in Git history even after removal from the working tree. Do not rely on delete-only cleanup for secrets already pushed.

## Interviews involving minors

- Obtain **parent or guardian permission** and follow **school/team policies** before interviewing Division B students.
- **Do not require** audio or video recording.
- Tell participants that involvement is **voluntary** and that they may skip questions.
- Collect only background information volunteers choose to share and that you need for context.

## Quotations in public write-ups

- **Paraphrase** by default in shared technical documentation.
- Use **verbatim quotations** in competition materials only when captured accurately and permission is documented in private records.

## Revision history

| Date | Change |
|------|--------|
| 2026-12-17 | Initial private research guide created |
| 2026-12-21 | Point private PSIC materials to `~/scioly-pip/PSIC_Private/`; align with repository cleanup |
| 2026-12-22 | Allow public paraphrased `docs/PSIC_*.md`; keep ORISE PDFs, scripts, audits, transcripts, and consent private |