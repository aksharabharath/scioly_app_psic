# Independent grading evaluation — Circuit Lab local classifier

**Status:** **Complete** — reviewer labels locked **2026-12-20**; scoring in [evaluation_results.md](evaluation_results.md).

**Purpose:** Measure whether Pip’s deterministic `grading.mjs` generalizes to **new** synthetic student wording — separate from the 44-case development suite and the 16-case diagnostic/regression suite (which guided recent fixes).

## Why this exists

The diagnostic suite rose from **62.5% to 100%** after pattern updates tuned using those same miss patterns. That improvement is **regression evidence**, not independent proof that new phrasing will classify correctly. This folder holds a **sealed 30-case set** for coach/teacher review **before** any automated scoring.

## Repository context (inspection record)

| Item | Value |
|------|--------|
| Branch | `feature/pip-guest-demo-release` |
| Improved grader commit | `57606f8` (current HEAD when packet was prepared) |
| Baseline grader commit | `01bd627` (pre-pattern-expansion classifier) |
| Labels used locally | `uses-current`, `near-battery`, `same-path`, `open-no-current`, `unclear` |
| Stages graded | `predict`, `transfer`, `open` (`explore` → always `unclear`) |

Synthetic data only — not real student submissions. Not a representative Division B sample.

## Files

| File | Audience | Contents |
|------|----------|----------|
| [labeling_rubric.md](labeling_rubric.md) | Reviewer | Category definitions (no test answers) |
| [reviewer_packet.md](reviewer_packet.md) | Reviewer | 30 questions + student responses — **no answer key** |
| [reviewer_labels_template.csv](reviewer_labels_template.csv) | Reviewer | Blank label + justification columns |
| [authoring_style_index.csv](authoring_style_index.csv) | Evaluation team only | Style tags (A–F) for later analysis — **not** gold labels |
| [reviewer_labels_final_2026-12-20.csv](reviewer_labels_final_2026-12-20.csv) | Team | Locked reviewer gold labels |
| [independent_cases_reviewed.mjs](independent_cases_reviewed.mjs) | Evaluation | Cases + expected labels for runners |
| [evaluation_results.md](evaluation_results.md) | Judges | **Independent 30-case results** |
| `_grading_snapshot_01bd627.mjs` | Repro | Baseline `grading.mjs` excerpt from git (not imported by app) |

**Do not share** `authoring_style_index.csv` with the reviewer if you want them blind to response-style grouping.

## Workflow

### Step 1 — Independent review (required next)

1. Give the reviewer **only**:
   - `labeling_rubric.md`
   - `reviewer_packet.md`
   - `reviewer_labels_template.csv` (or a copy)
2. Reviewer fills **expected classification** and **brief scientific justification** for each `N001`–`N030`.
3. Reviewer flags uncertain items in the **uncertainty** column — resolve with discussion before locking labels.
4. **Reviewer must not** see Pip predictions, prior benchmark scores, or author gold labels.

### Step 2 — Lock labels (evaluation team)

1. Copy completed CSV to a secured name (e.g. `reviewer_labels_final_YYYY-MM-DD.csv` — store outside public repo if needed).
2. Create `independent_cases_reviewed.mjs` (or `.json`) with: case ID, stage, prompt context, response, **reviewer** expected label, de-identified rationale.
3. Record review completion date and grader commit hash to evaluate (`57606f8` and/or later).

**Do not** change reviewer labels because Pip disagrees. Document genuine rubric corrections explicitly.

### Step 3 — Run evaluation (after Step 2 only)

1. Run sealed cases against classifiers at `01bd627` and `57606f8` (e.g. `git worktree` — do not reset the user’s branch).
2. Compute metrics in [evaluation_results.md](evaluation_results.md).
3. Run regression suites (`node --test`, `grading-benchmark.mjs`, `grading-holdout-benchmark.mjs`) — **do not** tune `grading.mjs` using these 30 cases.
4. Update `docs/evidence/accuracy_benchmark.md` and `accuracy_progress.md` with a short pointer to finalized independent results.

### Step 4 — Integrity rules

- No student interview text in this set.
- No participant/reviewer names in git.
- No edits to `grading.mjs` during evaluation runs.
- No commits of reviewer identity or consent artifacts.

## Contact

Reviewer recruitment and return of completed sheets are **team-operated** outside this repository.