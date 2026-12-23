# PSIC judge-facing documentation audit (2026-12-22)

Read-only inventory of **public GitHub `origin/main`** vs **local working tree**, plus documentation edits performed in this pass. **No application code commits or pushes.**

## A. Repository audit — overall state

### Git pointers

| Ref | SHA | Note |
|-----|-----|------|
| `origin/main` (fetched) | `ec7ad221…` | Tip at audit time (“Fix guest access labels…”) |
| Ancestor | `1e7a035…` | Mermaid diagram sources commit — **on** `main` |
| Local `HEAD` | Same as `origin/main` | Clean branch pointer; **many** local doc changes unstaged |

### What judges see on GitHub today (`origin/main`)

**Tracked and useful**

- Root [`README.md`](../README.md) — **rewritten** in this pass (not pushed yet).
- Evidence: `docs/evidence/*`, `docs/validation/*`, `docs/research/literature_review.md`
- Safety/process: `docs/safety/*`, `docs/process/*`
- **Six** Mermaid sources: `docs/psic_submission/assets/fig_{01,03,04,09,10,13}_*.mmd`
- Wave 2 locked eval JSON/MD; V2 experiment report; production spot-check

**Not on `origin/main` (local / untracked)**

- Most of `docs/psic_submission/` (11-page assembly, PDF, HTML, video scripts, screenshots, PNG figure exports)
- Wave 3 results (`classifier_eval_wave3_2026-12-22.*`), Wave 3 phase reports under `docs/evidence/validation/wave3/`
- Phase 4 audits under `docs/psic_submission/PHASE4_*`
- Scripts: `run_wave3_frozen_v2_eval.mjs`, Playwright capture scripts

Judges cloning **only** GitHub will **not** see submission PDF or Wave 3 JSON until you publish them.

### Important inconsistencies found (before fixes)

| Issue | Where | Resolution |
|-------|--------|------------|
| Wave 2 “pending labeling” | `classifier_evaluation.md`, `literature_review.md`, `research_to_features.md`, assembly (local) | Updated tracked eval docs; README clarifies **18/35** on `main` |
| Wave 3 omitted | Public docs on `main` | Added to `classifier_evaluation.md` + README (files marked when published) |
| “25 lessons” vs 23+2 | Older materials | README: **23 events**, **46** MC items, **2** interactives |
| Video “46 questions, 23 events” | `Pip_PSIC_Video_Script_v4.md` (local) | **Consistent** with code (not 25 events) |
| `fig_13` stale “Wave 2 pending” | Remote `.mmd` | Local `.mmd` updated (unpushed) |
| Stale tip in `classifier_evaluation.md` | Cited `1e7a035` only | Replaced with evaluation summary table |
| Internal audit noise | `docs/psic_submission/pass_*` (local) | **Not** linked from README; keep local until you choose to publish or archive |

### Documents that may confuse judges if published as-is

| Document | Concern | Recommendation |
|----------|---------|------------------|
| `docs/safety/DEPLOYMENT_MISMATCH_INVESTIGATION.md` | Historical deploy drift | Keep for engineering; **not** in judge nav |
| `docs/process/TESTING_AND_ITERATION.md` | Internal iteration notes | Link only from developer section |
| `pass_1_source_audit.md`, `pass_3_visual_and_final_audit.md` | Pre-submission snapshots | Archive or exclude from judge path |
| Duplicate eval JSON dates (`2026-12-23` untracked) | Risk of contradictory metrics | **Decision:** which JSON is canonical before push |

### Accuracy vs implementation

- **Rule-based classifier** — correctly described in updated README; not ML.
- **Guest scope** — matches `GUEST_INTERACTIVE = ['series']`.
- **27/30** — documented as **same-set re-score**, not holdout.
- **Wave 3 19/45** — consistent with frozen JSON locally; **not** on remote yet.
- **COPPA/FERPA** — not claimed in new README.

---

## B. Changes made (this pass)

| File | Action |
|------|--------|
| [`README.md`](../README.md) | **Replaced** with PSIC judge entry point |
| `docs/evidence/validation/classifier_evaluation.md` | **Rewrote** — Waves 1–3, V2 fixture, limitations |
| `docs/research/literature_review.md` | **Updated** §5 demonstrated results (Wave 2/3) |
| `docs/evidence/research_to_features.md` | **Updated** wave table (if not already aligned) |
| `docs/psic_submission/assets/fig_13_benchmark_results.mmd` | **Updated** evaluation nodes (incl. Wave 2/3); comment header |
| `docs/PSIC_JUDGE_DOCUMENTATION_AUDIT_2026-12-22.md` | **Created** (this report) |

**Not modified:** `grading.mjs`, `public/*`, `lib/*`, `api/*`, `server.mjs`, `package.json`, PDF/video binaries.

**Pre-existing local modifications preserved** (not reverted): e.g. `claims_and_evidence.md`, some `classifier_eval_wave*` JSON/MD, `fig_13` prior edits.

---

## C. README review

### Section outline (new)

1. Project introduction (PSIC context, rule-based classifier)  
2. Live demonstration (guest table + spot-check caveat)  
3. How Pip works (5-step + Mermaid links)  
4. Scope / counts (23 + 46 + 2 interactives)  
5. Technical architecture (table)  
6. Research & evaluation (separated categories)  
7. Privacy & safety  
8. Repository guide for judges  
9. Future work  
10. Running locally (developers)

### Verified facts included

- 23 events, 46 MC items, 2 interactives, 1 guest interactive  
- I = V/(R₁+R₂); 0.20 A / 0.15 A demo  
- 170 tests, 44/44, 16/16, 10→27/30, 18/35 Wave 2 V1, 19/45 Wave 3 V2  
- n=2 qualitative; no learning gains  
- Guest `aiAvailable: false` spot-check; deploy SHA unverified  

### Intentionally excluded (unverified or local-only)

- ORISE demonstration video: [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) (assembly title page)  
- Full verbatim student quotes except permission note  
- Usage statistics / user counts  
- COPPA/FERPA compliance  
- Exact production Git SHA  
- Links to untracked `docs/psic_submission/Pip_PSIC_11page_Assembly.md` in main nav (noted as local-only)

---

## D. Remaining issues — needs your decision

1. **Publish batch:** Push README + updated eval docs + `fig_13.mmd` + Wave 3 JSON/reports + optional trimmed `docs/psic_submission/` index?  
2. **Canonical eval artifacts:** Resolved in docs — [`docs/evidence/validation/EVALUATION_ARTIFACTS_CANONICAL.md`](evidence/validation/EVALUATION_ARTIFACTS_CANONICAL.md); full rubric pass in [`docs/PSIC_RUBRIC_EVIDENCE_MAP.md`](PSIC_RUBRIC_EVIDENCE_MAP.md).  
3. **11-page assembly / PDF:** Local assembly §3.3 includes Wave 2 **18/35** and Wave 3 **19/45**; PDF export/page-count issues remain separate from prose.  
4. **Video script:** v4 does not contain “await labels” (grep clean); [`PHASE4_VIDEO_SCRIPT_FACT_CHECK_2026-12-22.md`](psic_submission/PHASE4_VIDEO_SCRIPT_FACT_CHECK_2026-12-22.md) has a historical banner—verify on-camera eval wording before filming.  
5. **GitHub repo description:** Set on github.com (not done here) — e.g. “Division B practice · reasoning-first Circuit Lab demo”.  
6. **PNG diagrams:** Only `.mmd` on `main`; judges may want rendered PNGs in repo or submission only.

---

## E. Git safety

```text
# After this pass — expect:
#   M README.md
#   M docs/evidence/validation/classifier_evaluation.md
#   M docs/research/literature_review.md
#   M docs/evidence/research_to_features.md
#   M docs/psic_submission/assets/fig_13_benchmark_results.mmd
#   ?? docs/PSIC_JUDGE_DOCUMENTATION_AUDIT_2026-12-22.md
#   (plus pre-existing M/?? from submission work)
```

- **Application code:** not changed  
- **No deletions**  
- **No commit / push** performed  

Run `git status` before your next commit to bundle judge-facing doc updates separately from eval JSON experiments.