# Pip PSIC — Targeted remediation report

> **Superseded for current readiness by** [CURRENT_REPOSITORY_STATUS.md](./CURRENT_REPOSITORY_STATUS.md) **(2026-12-21 complete discrepancy remediation).** Retain this file as a record of the targeted pass (video N3, classifier wording, PDF QA PNG regeneration).

**Remediation date:** 2026-12-21 (Pacific)  
**Basis:** [FINAL_DISCREPANCY_CLOSURE_REPORT.md](./FINAL_DISCREPANCY_CLOSURE_REPORT.md)  
**Evidence baseline:** `1937c8e338ecad011c16cdd7098082c4a9d2b429`  
**Git policy:** No stage, commit, push, branch switch, reset, or deploy.

**Repository cleanliness:** **Not clean** — material user-dependent and external items remain (§8). Documentation and evidence alignment improved; submission packet still largely untracked on public git.

---

## 1. Phase 1 — Workspace (actual state)

| Item | Value |
|------|--------|
| **HEAD** | Detached at `1937c8e338ecad011c16cdd7098082c4a9d2b429` |
| **`main`** | `1937c8e` tracking `origin/main` (same tip) |
| **Other branches** | Several local branches diverge from `origin/main` (e.g. `feat/test-drive` ahead 11 / behind 32); **not used** in this pass |
| **Baseline** | **`1937c8e` remains correct** submission evidence commit |
| **Disk** | ~3.3 GiB free on data volume at start (99% used); sufficient for pymupdf QA raster |

**Tracked modifications:** 16 paths under `README.md`, `docs/evidence/*`, `docs/research/literature_review.md`, `docs/safety/DEPLOYMENT_MISMATCH_INVESTIGATION.md`, `docs/validation/independent_evaluation/evaluation_results.md`

**Untracked (2026-12-22 audit):** `docs/psic_submission/` (entire packet), `scripts/capture-psic-production-screenshots.playwright.mjs`. **Tracked on `origin/main` since `007115b`:** `production_spotcheck_2026-12-21.md`. **Gitignored (not public):** `docs/research/findings/qualitative_feedback_summary.md`.

---

## 2. Resolution map (closure finding → this pass)

| ID | Closure status | This pass outcome |
|----|----------------|-------------------|
| **N3** | NEEDS AKSHARA | **FIXED AND VERIFIED** — `Pip_PSIC_Video_Script_v4.md` step 3 + editor checklist |
| **N2** | NEEDS AKSHARA | **FIXED AND VERIFIED** — regenerated **11** `_pdf_qa_pages/*.png` from current PDF (pymupdf) |
| **L1** | ORISE demonstration video URL | **RESOLVED** — [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) on assembly title page |
| **C1** | NEEDS AKSHARA | **UNRESOLVED** — no commit; packaging unchanged |
| **H8** | EXTERNAL | **UNRESOLVED** — Vercel SHA not checked |
| **M4** | VERIFIED | **CLARIFIED** — timezone labels on wave-1/2 result Markdown |
| **H5 / E5** | FIXED | **REINFORCED** — re-score qualifiers on eval result MD + claims SHA alignment to `1937c8e` |

---

## 3. Phase 2 — Work performed

### A. Evaluation integrity

| Suite | Verified @ `1937c8e` | Evidence |
|-------|----------------------|----------|
| Development **44** | **44/44** | `npm run benchmark` |
| Diagnostic **16** | **16/16** | `npm run benchmark:holdout` |
| Reviewer **30** (synthetic) | First pass **10/30** @ `01bd627` (historical, `evaluation_results.md`); **re-score 27/30** | `run_independent_evaluation.mjs` → accuracy **0.9**; N002, N005, N027 abstain |
| Wave 2 **35** | **0** labels; pending | `classifier_eval_wave2_2026-12-22.*` |
| `npm test` | **170/170** | `npm test` |

**Edits:** `classifier_evaluation.md`, `classifier_eval_wave1_2026-12-22.md`, `classifier_eval_wave2_2026-12-22.md`, `claims_and_evidence.md` (E-BENCH-05 / E5 point to `1937c8e` JSON). No historical **10/30** or benchmark scores altered.

### B. Date integrity

- **Label lock:** 2026-12-20 (unchanged; CSV filename + metadata).
- **Interviews:** 2026-12-07 coach, 2026-12-14 student (unchanged in public docs).
- **Eval run filenames `2026-12-22`:** Documented as **UTC calendar day** of runner execution; Pacific doc work 2026-12-21 (wave-1/2 result MD headers).
- **Git `1937c8e` metadata anomaly:** Retained as “cause not confirmed” in `claims_and_evidence.md` (no rebase claim).

### C. Video consistency (N3)

**Evidence:** `public/app.js` — `beginGuestCircuitDemo` → `requestTestDriveAcknowledgement` → `startGuestSessionBody()` without user clicking `#session` (`~L865–886`). Guest active label **End guest demo** (`~L829`).

**Changed:** `Pip_PSIC_Video_Script_v4.md` — step 3 explicit auto-start; guest vs signed-in **Start session** distinction; editor checklist item.

### D. PDF integrity

| Check | Result |
|-------|--------|
| Pages | **11** (`pypdf`) |
| Size | **989,630** bytes (~0.94 MB) |
| Letter | 612×792 pt |
| Min font claim | **≥12 pt** via `psic_print.css` (glyph-level not re-audited) |
| Video URL gate | Assembly title page: [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs); regenerate PDF/HTML binaries if they predate this update |
| QA raster | **11/11** PNGs in `_pdf_qa_pages/` regenerated from PDF (**N2** closed) |
| Assembly | Not modified in this pass |

### E. Cross-doc consistency

Re-scanned README, claims matrix, testing summary, assembly, evidence index, audit passes, closure report. No new factual conflicts found beyond known external gaps. Historical pass_1/pass_3 **157** tests remain labeled historical.

### F. Placeholder audit (public repo)

| Pattern | Classification | Action |
|---------|----------------|--------|
| Demonstration video URL (assembly) | **SET** | [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) |
| `PENDING AKSHARA CONFIRMATION` in video v4 / AI worksheet | Video recorder/editor, narration polish (§3); **DeepSeek artwork resolved** |
| `AKSHARA CONFIRMATION` in closure report | **Documentation of open item** | No change |
| `TODO` / `FIXME` in `docs/` / submission | **None material** in PSIC paths | — |
| `[TBD]` / `[INSERT` | **None** in tracked evidence | — |
| Broken `s01.png` index link | **Fixed** (prior closure) | Verified `EVIDENCE_INDEX` |

---

## 4. Files changed (this targeted pass)

| File | Change |
|------|--------|
| `docs/psic_submission/Pip_PSIC_Video_Script_v4.md` | N3 guest auto-start; checklist |
| `docs/evidence/validation/classifier_evaluation.md` | Re-score qualifier on 27/30 row |
| `docs/evidence/validation/results/classifier_eval_wave1_2026-12-22.md` | UTC date note; re-score qualifier |
| `docs/evidence/validation/results/classifier_eval_wave2_2026-12-22.md` | UTC date note |
| `docs/evidence/claims_and_evidence.md` | E-BENCH-05 / E5 / SHA table → `1937c8e` JSON |
| `docs/psic_submission/EVIDENCE_INDEX.md` | Link to this report |
| `docs/psic_submission/FINAL_DISCREPANCY_CLOSURE_REPORT.md` | Follow-on pointer |
| `docs/psic_submission/_pdf_qa_pages/page-01.png` … `page-11.png` | Regenerated (binary) |
| `docs/psic_submission/TARGETED_REMEDIATION_REPORT.md` | **This file** |

**Not changed:** assembly manuscript, application code, `PSIC_Private/`, PDF/HTML sources (except QA PNGs derived from existing PDF).

---

## 5. Phase 4 — Verification

| Step | Result |
|------|--------|
| `npm test` | **170** pass, **0** fail |
| `npm run benchmark` | **44/44** |
| `npm run benchmark:holdout` | **16/16** |
| `run_independent_evaluation.mjs` | **27/30** (0.9) |
| `node --check server.mjs grading.mjs` | OK |
| Markdown links (EVIDENCE_INDEX, spotcheck, qualitative summary, PDF) | Targets exist in workspace |
| Placeholder re-grep | Only intentional video URL + AKSHARA confirmation markers |
| `git diff --check` | Trailing whitespace warnings on several MD lines (pre-existing style); **no conflict markers** |
| Secrets / private files | No consent or transcript content added |

---

## 6. Remaining unresolved (do not mark complete)

| Item | ID | Owner |
|------|-----|--------|
| Vercel production Git SHA | **H8** | Akshara / external |
| Video URL in PDF & assembly | **L1** | Akshara (after upload) |
| DeepSeek artwork disclosure | **RESOLVED** (author-confirmed 2026-12-22) | In assembly + AI worksheet |
| Video recorder/editor disclosure | **PENDING** | AI worksheet §3 |
| Consent vs public quote claims | §14 closure | Akshara vs private records |
| Commit submission + evidence to git | **C1**, **H9** | Akshara |
| Optional: re-export PDF after video URL | — | Akshara |

---

## 7. New discrepancies (this pass)

| ID | Note | Status |
|----|------|--------|
| **NR1** | PDF file size grew **899,411 → 989,630** bytes vs closure pass (assembly/export drift on disk) | **NEEDS AKSHARA** — confirm whether PDF was re-exported intentionally; re-run `export_psic_pdf.mjs` after final video URL if needed |
| **NR2** | `git diff --check` trailing whitespace on evidence MD headers | **Low** — cosmetic; optional cleanup on commit |

---

## 8. Final Git status

```
## HEAD (no branch)
 M .gitignore
 M README.md
 M docs/evidence/accuracy_benchmark.md
 M docs/evidence/claims_and_evidence.md
 M docs/evidence/research_to_features.md
 M docs/evidence/testing_summary.md
 M docs/evidence/validation/classifier_evaluation.md
 M docs/evidence/validation/physics_accuracy_review.md
 M docs/evidence/validation/privacy_safety_audit.md
 M docs/evidence/validation/results/classifier_eval_wave1_2026-12-22.json
 M docs/evidence/validation/results/classifier_eval_wave1_2026-12-22.md
 M docs/evidence/validation/results/classifier_eval_wave2_2026-12-22.json
 M docs/evidence/validation/results/classifier_eval_wave2_2026-12-22.md
 M docs/research/literature_review.md
 M docs/safety/DEPLOYMENT_MISMATCH_INVESTIGATION.md
 M docs/validation/independent_evaluation/evaluation_results.md
?? docs/evidence/validation/production_spotcheck_2026-12-21.md
?? docs/psic_submission/
?? docs/research/findings/
?? scripts/capture-psic-production-screenshots.playwright.mjs
```

**Staged / committed / pushed:** none.

---

*End targeted remediation report.*