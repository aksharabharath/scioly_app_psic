# Pip PSIC — Final forensic discrepancy closure report

> **Superseded for current readiness by** [CURRENT_REPOSITORY_STATUS.md](./CURRENT_REPOSITORY_STATUS.md) **(updated 2026-12-22).** Historical **2026-12-21** closure log only. Current public GitHub tip: **`1e7a035`** (see status doc for Batch A `007115b` / A.1 `75fa8e1`). Qualitative summary: **gitignored**, not public. Production spot-check: **tracked** since **`007115b`**. Rows marked **FIXED** may reflect pre-push working-tree state. **Policy reversed after this pass:** C2/H4/H12 rows that describe a *public* qualitative summary are **obsolete**—see Batch A.1 + manifest **R** classification.

**Closure pass date:** 2026-12-21 (Pacific)  
**Repository:** `/Users/radha/scioly-pip/scioly_app_psic`  
**Evidence baseline commit:** `1937c8e338ecad011c16cdd7098082c4a9d2b429`  
**Production URL:** https://pipscioly.vercel.app  
**Prior audits:** Judge-level forensic audit + remediation pass (same calendar day; see agent transcript). This document is the **second independent closure pass** requested after remediation.

**Follow-on:** [TARGETED_REMEDIATION_REPORT.md](./TARGETED_REMEDIATION_REPORT.md) (2026-12-21 Pacific) resolves remaining closure items where evidence permits.

---

## 1. Initial workspace state (start of closure pass)

| Field | Value |
|-------|--------|
| **Branch / HEAD** | **Detached** `HEAD` at `1937c8e338ecad011c16cdd7098082c4a9d2b429` (same tip as local `main`) |
| **HEAD SHA** | `1937c8e338ecad011c16cdd7098082c4a9d2b429` |
| **`git status --short --branch`** | See §15 (unchanged policy: no stage/commit/push) |

**Modified tracked files (remediation + closure):**  
`.gitignore`, `README.md`, `docs/evidence/*` (claims, testing, benchmarks, validation reports, classifier result JSON/MD), `docs/research/literature_review.md`, `docs/safety/DEPLOYMENT_MISMATCH_INVESTIGATION.md`, `docs/validation/independent_evaluation/evaluation_results.md`

**Untracked paths:**  
`docs/psic_submission/` (full submission packet), `docs/evidence/validation/production_spotcheck_2026-12-21.md`, `docs/research/findings/` (contains public `qualitative_feedback_summary.md`), `scripts/capture-psic-production-screenshots.playwright.mjs`

**Tests at start:** `npm test` @ `1937c8e` → **170 passed**, **0 failed** (~5.4 s).

---

## 2. Audit scope

Re-read and cross-checked:

- Public README and evidence matrix (`claims_and_evidence.md`, `testing_summary.md`, classifier/physics/privacy validation, production spotcheck).
- Submission assembly (`Pip_PSIC_11page_Assembly.md`), exported `Pip_PSIC_Submission.pdf` / `.html`, `EVIDENCE_INDEX.md`, audit passes 1–3, video scripts v3/v4, screenshot guide and assets.
- Implementation spot-checks: guest config (live), benchmarks, independent 30-case runner.
- `.gitignore` vs public evidence index links.
- Date policy: git committer dates vs event dates vs filesystem mtimes.

**Out of scope (by instruction):** Publishing private interview inventories, consent forms, or `PSIC_Private/` contents; git history rewrite; deploy; commit.

---

## 3. Original forensic finding IDs — final status

Statuses used: **FIXED AND VERIFIED**, **VERIFIED — NO CHANGE**, **HISTORICAL**, **NEEDS AKSHARA**, **EXTERNAL VERIFICATION REQUIRED**, **UNVERIFIABLE**.

### Critical (C1–C7)

| ID | Issue (summary) | Final status | Verification / notes |
|----|-----------------|--------------|----------------------|
| **C1** | Submission packet mostly outside Git | **NEEDS AKSHARA** | `docs/psic_submission/` remains **untracked**; assembly, PDF, screenshots, and scripts are present locally but not on `origin/main`. Safe packaging recommendation in §7. No commit performed. |
| **C2** | Public qualitative summary blocked by `.gitignore` | **FIXED AND VERIFIED** | `.gitignore` now has `!docs/research/findings/qualitative_feedback_summary.md`. File exists under `docs/research/findings/` (untracked until user commits). |
| **C3** | `claims_and_evidence.md` self-contradiction at submission SHA | **FIXED AND VERIFIED** | Matrix cites **`1937c8e`**, **170** tests, spotcheck path, re-score wording; remediation removed HEAD mismatch. Closure pass removed unconfirmed **rebase/cherry-pick** explanation for `1937c8e` metadata (§3 new **N1**). |
| **C4** | Git author/committer dates: child older than parent on `1937c8e` | **VERIFIED — NO CHANGE** | `git log` shows `1937c8e` dated **2026-12-14** atop commits dated **2026-12-17–21**. Documented as **observed anomaly**; **cause unconfirmed** (no history rewrite). |
| **C5** | Classifier “coach” labels vs developer-authored texts | **FIXED AND VERIFIED** | Assembly, `classifier_evaluation.md`, `research_to_features.md`, `evaluation_results.md`, and video v4 consistently: **30 synthetic** texts; **same coach** as 2026-12-07 interview locked labels **2026-12-20**; **not** student submissions. |
| **C6** | `DEPLOYMENT_MISMATCH_INVESTIGATION.md` stale | **HISTORICAL** | Banner added (2026-12-21 remediation): historical `a74170e` snapshot; points to spotcheck + privacy audit. **VERIFIED** banner present. |
| **C7** | v3 timed script not in workspace | **VERIFIED — NO CHANGE** | `Pip_PSIC_Video_Script_v4.md` documents provenance; v3 file retained as remediated archive. Line-by-line v3 from ChatGPT conversation **still unavailable** — **UNVERIFIABLE** for that artifact. |

### High (H1–H12)

| ID | Issue (summary) | Final status | Verification / notes |
|----|-----------------|--------------|----------------------|
| **H1** | `testing_summary.md` said **155** tests | **FIXED AND VERIFIED** | Now **170** @ `1937c8e`; re-run closure pass **170/170**. |
| **H2** | README “25 lessons” | **FIXED AND VERIFIED** | README clarifies **23 event lessons + 2 interactives**. `claims_and_evidence.md` H2 row updated in closure pass (no longer calls README stale). |
| **H3** | `research_to_features.md` stale interview framing | **FIXED AND VERIFIED** | n=2, coach 2026-12-07, synthetic 10→27 same-set narrative aligned with assembly. |
| **H4** | `claims_and_evidence.md` E-INT rows outdated | **FIXED AND VERIFIED** | Points to `qualitative_feedback_summary.md`; permission/sibling wording qualified. |
| **H5** | 27/30 as “independent” in places | **FIXED AND VERIFIED** | Assembly, claims matrix, benchmarks, video v4, PDF text layer (p.7) use **re-score / same 30** language. |
| **H6** | Wave-1 independence eroded by design | **VERIFIED — NO CHANGE** | Documented limitation: regression cases derived from wave-1 miss **wording**; first pass **10/30** @ `01bd627` retained as historical result. |
| **H7** | “Not used to tune” vs post-score pattern work | **VERIFIED — NO CHANGE** | `GRADING_BENCHMARK.md` / `accuracy_progress.md` state **44-case dev suite used for tuning**; 27/30 labeled **diagnostic re-score**, not classroom proof. Wording is consistent if judges read benchmark docs. |
| **H8** | Production deploy SHA unknown | **EXTERNAL VERIFICATION REQUIRED** | Live `GET /api/guest/config` (closure pass) still `aiAvailable: false`. **No** `x-git-sha` or equivalent in response. See §8. |
| **H9** | Detached HEAD + uncommitted work | **NEEDS AKSHARA** | Intentional per instructions. Safe recommendation §9. |
| **H10** | PDF page-count risk | **FIXED AND VERIFIED** (with caveats) | `Pip_PSIC_Submission.pdf`: **11** pages, **Letter** (612×792 pt), **899,411** bytes (~0.86 MB). Typography targets **≥12 pt** via `assets/psic_print.css` + Playwright print. **Pixel-level/page raster QA** degraded: `_pdf_qa_pages/` emptied during a failed export retry (disk full); see **N2**. |
| **H11** | README vs production host model | **FIXED AND VERIFIED** | README describes combined host: guest Series + sign-in affordances; matches spotcheck. |
| **H12** | `interview_inventory.md` on disk but gitignored | **VERIFIED — NO CHANGE** | Correct for privacy; public docs use `qualitative_feedback_summary.md` + assembly disclaimers. Inventory **not** copied into public report. |

### Medium batch (forensic §D — assigned M1–M11 for traceability)

| ID | Issue | Final status |
|----|--------|--------------|
| **M1** | Literature review doc date vs `1937c8e` committer date | **FIXED AND VERIFIED** — `literature_review.md` header uses **2026-12-14** committer date @ `1937c8e`. |
| **M2** | `PSIC_Private` principal/E-001 narratives | **VERIFIED — NO CHANGE** — private tree; public assembly excludes principal interview. |
| **M3** | Stale `video_evidence_checklist.md` paths | **UNVERIFIABLE** — file not in public repo at closure; no edit. |
| **M4** | `classifier_eval_*_2026-12-22` filenames vs Dec 21 evening | **VERIFIED — NO CHANGE** — evaluation run timestamp **UTC calendar date**; acceptable if labeled as run date, not interview date. |
| **M5** | `physics_accuracy_review.md` **165** vs **170** | **FIXED AND VERIFIED** — report cites **170** @ `1937c8e` with historical footnote for 157/165. |
| **M6** | Historical pass docs **157** tests | **HISTORICAL** — pass_1/pass_3 labeled snapshots @ `0fbf9a7`; supplement + index point to **170**. |
| **M7** | Fig 12 timeline dates | **VERIFIED — NO CHANGE** — video-only per 11-page plan. |
| **M8** | pass_3 “no PDF” vs PDF on disk | **FIXED AND VERIFIED** — closure note on pass_3 + `EVIDENCE_INDEX.md` PDF row. |
| **M9** | `final_pdf_production_plan.md` stale SHA / coach date | **PARTIALLY FIXED** — header cites `1937c8e`; page-2 blueprint coach date updated; other `0fbf9a7` references remain as **planning archive** (superseded by assembly). |
| **M10** | `screenshot_capture_guide.md` cites `0fbf9a7` | **VERIFIED — NO CHANGE** — guide still valid for URLs/steps; deploy SHA caveat unchanged. |
| **M11** | `EVIDENCE_INDEX` broken screenshot paths (`s01.png`) | **FIXED AND VERIFIED** — paths now `s01_landing.png` … `s08_privacy_dialog.png`. |

### Low batch (forensic §D)

| ID | Issue | Final status |
|----|--------|--------------|
| **L1** | Demonstration video URL | **RESOLVED** — [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) on assembly title page; re-export PDF/HTML binaries if needed. |
| **L2** | Wave-2 **35** pending | **VERIFIED — NO CHANGE** — consistent; runner returns `PENDING_INDEPENDENT_LABELING`. |
| **L3** | Coach date “not recorded” in older pass_1 private-audit row | **HISTORICAL** in pass_1 §4; **superseded** by **2026-12-07** in assembly and public qualitative summary. |

---

## 4. New discrepancies discovered (closure pass)

| ID | Finding | Status | Action |
|----|---------|--------|--------|
| **N1** | `claims_and_evidence.md` inferred cherry-pick/rebase for `1937c8e` without proof | **FIXED AND VERIFIED** | Replaced with “cause **not confirmed**” per canonical date policy. |
| **N2** | `_pdf_qa_pages/*.png` deleted (empty dir) after export script ran with disk full | **FIXED AND VERIFIED** (targeted pass) | **11** QA PNGs regenerated from `Pip_PSIC_Submission.pdf` via pymupdf (see targeted remediation report). |
| **N3** | Video v4 step “**Start session**” vs guest **auto-start** after notice | **FIXED AND VERIFIED** (targeted pass) | `Pip_PSIC_Video_Script_v4.md` step 3 + editor checklist; see [TARGETED_REMEDIATION_REPORT.md](./TARGETED_REMEDIATION_REPORT.md). |
| **N4** | Closure pass re-touched `Pip_PSIC_Submission.pdf` mtime (export attempt) | **VERIFIED — NO CHANGE** | File size unchanged (**899,411** bytes); **11** pages re-validated with `pypdf`. |

---

## 5. Files changed in closure pass (this session) and why

| File | Why |
|------|-----|
| `docs/evidence/claims_and_evidence.md` | Remove unconfirmed rebase narrative (**N1**); fix H2/README **25 vs 23+2** row. |
| `docs/psic_submission/EVIDENCE_INDEX.md` | Fix screenshot links; add PDF/HTML rows; point VID to **v4**. |
| `docs/research/literature_review.md` | Physics evidence pointer → `1937c8e` (not `0fbf9a7`). |
| `docs/psic_submission/final_pdf_production_plan.md` | Supersession note; evidence commit `1937c8e`; coach date on page-2 blueprint. |
| `docs/psic_submission/pass_3_visual_and_final_audit.md` | Closure note that PDF now exists (historical §3 preserved). |
| `docs/psic_submission/FINAL_DISCREPANCY_CLOSURE_REPORT.md` | **This report** (only new deliverable requested). |

**Remediation pass files (prior in same working tree, verified not reverted):**  
`.gitignore`, `README.md`, `docs/evidence/testing_summary.md`, `research_to_features.md`, validation/classifier/physics/privacy docs, `DEPLOYMENT_MISMATCH_INVESTIGATION.md`, `evaluation_results.md`, classifier eval JSON/MD deltas, untracked `production_spotcheck_2026-12-21.md`, full `docs/psic_submission/` tree.

---

## 6. Files intentionally not changed (and why)

| Artifact | Why |
|----------|-----|
| `Pip_PSIC_Video_Script_v4.md` | Factual guest flow mostly verified; **N3** reported as suggested correction only. |
| `pass_1_source_audit.md` | **Historical snapshot** @ `0fbf9a7` (157 tests, etc.). |
| `Pip_PSIC_Draft_2.md`, `pass_2_page_blueprint.md` | Archive / superseded manuscripts. |
| `screenshot_capture_guide.md` | Functional; still references audit commit `0fbf9a7` with deploy caveat. |
| Application code (`grading.mjs`, `app.js`, …) | No documentation claim required code change. |
| `docs/evidence/interview_inventory.md` | **Gitignored** private inventory; permissions referenced via public summary only. |
| `PSIC_Private/**` | Private research/submission workspace; not modified. |

---

## 7. Packaging: public Git vs ORISE vs private

| Path / artifact | Recommended destination | Notes |
|-----------------|-------------------------|--------|
| **Application source** (`public/`, `api/`, `lib/`, `grading.mjs`, `tests/`) | **Public GitHub** | Already on `main` @ `1937c8e`. |
| `docs/evidence/claims_and_evidence.md`, `testing_summary.md`, validation reports, `production_spotcheck_2026-12-21.md` | **Public GitHub** | Judge traceability; commit when ready. |
| `docs/research/literature_review.md` | **Public GitHub** | On `main`; closure edit uncommitted. |
| `docs/research/findings/qualitative_feedback_summary.md` | **Public GitHub** (de-identified) | Allowed by `.gitignore` exception; **no** transcripts. |
| `docs/validation/independent_evaluation/*` (CSV, runner, results) | **Public GitHub** | Synthetic labels + methodology. |
| `docs/psic_submission/Pip_PSIC_11page_Assembly.md` | **ORISE PDF source** + optional public mirror | Primary written submission source. |
| `docs/psic_submission/Pip_PSIC_Submission.pdf` | **ORISE upload** | 11-page packet; not required on public git but may be mirrored. |
| `docs/psic_submission/Pip_PSIC_Submission.html`, `assets/`, `scripts/export_psic_pdf.mjs` | **ORISE build chain** / optional public | Reproducible export. |
| `docs/psic_submission/assets/screenshots/s01–s08` | **ORISE / video** | Production captures; OK public. |
| `docs/psic_submission/Pip_PSIC_Video_Script_v4.md` | **Team filming**; optional public | v3 archived. |
| `docs/psic_submission/pass_*`, `EVIDENCE_INDEX.md`, `FINAL_DISCREPANCY_CLOSURE_REPORT.md`, `screenshot_capture_guide.md` | **Team QA**; optional public | Help judges only if kept current. |
| `docs/psic_submission/Pip_PSIC_Draft_2.md`, old blueprints | **Archive** | Do not upload to ORISE. |
| `scripts/capture-psic-production-screenshots.playwright.mjs` | **Public GitHub** optional | Re-capture tool. |
| `docs/evidence/interview_inventory.md`, `docs/research/interviews/`, `docs/submission/`, consent forms, raw transcripts | **Private** (`PSIC_Private/` or gitignored) | **Never** public Git. |
| `~/scioly-pip/PSIC_Private/` | **Private** | Full interview records, consent, pre-publication drafts. |

**Public index integrity:** After closure, `EVIDENCE_INDEX.md` links resolve within the submission folder or committed `docs/evidence/*` paths. Items still **off** public git until commit: entire `docs/psic_submission/` tree and spotcheck file.

---

## 8. Production deployment verification

| Check | Result |
|-------|--------|
| Live guest config (closure pass) | `aiAvailable: false`, voice flags **false** — **matches** spotcheck narrative |
| Deployed **Git SHA** | **EXTERNAL VERIFICATION REQUIRED** |

**How Akshara can find production commit SHA in Vercel:**

1. Sign in at https://vercel.com and open the **Pip / pipscioly** project.  
2. Open the **Deployments** tab.  
3. Select the deployment marked **Production** (domain `pipscioly.vercel.app`).  
4. In deployment details, read **Source** / **Commit** (Git SHA).  
5. Compare that SHA to `1937c8e338ecad011c16cdd7098082c4a9d2b429` locally (`git show <sha>`).  
6. If the UI shows only a branch name, use **View Build Logs** or GitHub link from the deployment row to identify the commit.

Do **not** claim production equals `1937c8e` until this step is done.

---

## 9. Detached HEAD and working tree (safe recommendation — not executed)

| Layer | State |
|-------|--------|
| **Baseline commit** | `1937c8e` — evidence/tests/benchmarks referenced by submission |
| **Working tree** | Modified tracked evidence/README + untracked submission packet |
| **Production** | Unknown SHA; spot-check config only |

**Suggested workflow (Akshara runs manually):**

```sh
cd scioly_app_psic
git switch -c psic-submission-20261221   # from detached HEAD at 1937c8e
# Review: git status, git diff
# Optionally commit evidence + submission in logical chunks
# Push branch when ready; do not force-push main
```

Keep `PSIC_Private/` and gitignored interview files **out** of commits.

---

## 10. PDF verification results

| Criterion | Result |
|-----------|--------|
| **File** | `docs/psic_submission/Pip_PSIC_Submission.pdf` |
| **Page count** | **11** (`pypdf`, closure pass) |
| **Page size** | **US Letter** (612×792 pt) |
| **File size** | **899,411** bytes (~**0.86 MB**) — **under 30 MB** |
| **Min body font** | Export pipeline uses `assets/psic_print.css` (`html { font-size: 12pt; }`, Arial). **Embedded PDF font sizes not measured** (subset fonts); compliance inferred from CSS + Playwright print, not glyph-level audit. |
| **Assembly alignment** | Text layer includes **Summary**, **27/30 re-score**, **`aiAvailable: false` spot-check qualification**, coach **2026-12-07** — consistent with `Pip_PSIC_11page_Assembly.md`. |
| **Figures / clipping** | **Not re-rasterized** in closure pass (**N2**); prior QA PNGs absent. Manual ORISE preview still advised. |
| **VIDEO URL** | [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) on assembly title page |

---

## 11. AI-tool disclosure status

| Category | Finding |
|----------|---------|
| **Documented as used** | **Cursor**, **OpenAI Codex**, **ChatGPT** — coding/drafting (README, assembly, video v4). |
| **Available in application** | **Fireworks → DeepSeek** when `PIP_EXTERNAL_AI=enabled` + key; **Deepgram** when hosted voice enabled. |
| **Demonstrated guest path** | **Local rules only** (`aiAvailable: false` on production config check). |
| **Author-confirmed (post–2026-12-21)** | **DeepSeek artwork** for Pip visual assets — see current [AI_DISCLOSURE_PRE_SUBMISSION.md](./AI_DISCLOSURE_PRE_SUBMISSION.md) (not in this historical table). |
| **Still uncertain** | Video recorder/editor, spoken-narration polish, Fireworks/Deepgram in video segments — **PENDING** in current worksheet (not this historical table). |

---

## 12. Video consistency (v4 vs evidence)

| Topic | Match? |
|-------|--------|
| 23 lessons, guest interactive = Series | **Yes** |
| Text-only guest; `uses-current` string; **0.20 A** / **30 Ω → 0.15 A** | **Yes** (matches spotcheck + tests) |
| No swap-resistor beat after uses-current | **Yes** (script explicitly forbids) |
| 10/30 → 27/30 same-set; 170 tests; synthetic qualifier | **Yes** |
| Privacy: POST diagnose, no account DB; logs not ruled out | **Yes** |
| AI disclosure | **Partial** — DeepSeek **artwork** confirmed 2026-12-22; video production tools **pending** |
| Guest **auto-start** | **Yes** (v4 script remediated; signed-in path still uses **Start session**) |

---

## 13. Remaining Akshara actions

1. **Commit strategy:** Branch from detached `1937c8e`; commit evidence + optional public submission artifacts (**C1**, **H9**).  
2. **Vercel production SHA** — §8.  
3. **VIDEO URL** on title page: **https://youtu.be/Ei0oKN03DNs** (**L1** resolved; confirm exported PDF).  
4. **Video recorder/editor and narration polish** confirmation (**§11**; DeepSeek artwork resolved in current worksheet).  
5. **Consent:** Confirm public quote permission against **private** consent records (do not commit forms).  
6. **Regenerate `_pdf_qa_pages/`** when disk space available (**N2**).  
7. **Video v4:** Apply **N3** before filming.  
8. **ORISE upload:** Final PDF preview read-through (figures legible at print size).

---

## 14. External verification requirements

- **Vercel production Git SHA** (**H8**)  
- **Optional:** Pixel-level screenshot diff vs production after future deploys  
- **Consent forms** (private records) vs public permission claims  

---

## 15. Test and benchmark results (closure pass @ `1937c8e`)

| Command | Result |
|---------|--------|
| `npm test` | **170** passed, **0** failed |
| `npm run benchmark` | **44/44** |
| `npm run benchmark:holdout` | **16/16** |
| `run_independent_evaluation.mjs` | **27/30** (accuracy **0.9**); mismatches **N002, N005, N027** |
| Playwright E2E | **Not run** (separate scripts; not in 170) |

---

## 16. Final Git status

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

**Staged:** none · **Committed:** none · **Pushed:** none · **Branches switched:** none  

---

*End of final discrepancy closure report.*