# Pip PSIC — Current repository status

**Status date:** 2026-12-22 (Pacific, non-PDF documentation pass)  
**Scope:** Repository state, Markdown documentation, and publication classification — **not** PDF export QA or video production sign-off.  
**Git HEAD / `origin/main`:** `1e7a035547f1609c56bf6e4443d5135bd94f83c1` (`Add PSIC submission Mermaid source diagrams`)  
**Batch A evidence publication:** `007115b6682a6803d541f396b5d8be6653e8d80e` (2026-12-22 committer date)  
**Batch A.1 documentation clarification:** `75fa8e1922a43a25fad3e2b0dfdc145a97e27325`  
**Evidence reproducibility baseline (tests/benchmarks):** `1937c8e338ecad011c16cdd7098082c4a9d2b429`  
**Readiness:** Public evidence on GitHub; `docs/psic_submission/` Markdown **untracked** locally — awaiting Akshara confirmations below.

---

## Four distinct states (do not conflate)

| State | What it means now |
|-------|-------------------|
| **Working tree** | May include local doc edits beyond `1e7a035`; full `docs/psic_submission/` **untracked** on GitHub; assembly uses paraphrased student themes plus **one** researcher-confirmed verbatim quotation (§2)—not raw transcripts |
| **Committed GitHub (`origin/main` @ `1e7a035`)** | **170** tests in `testing_summary.md` (Batch A `007115b` / A.1 `75fa8e1`); README **23 + 2 interactives**; `production_spotcheck_2026-12-21.md` **tracked**; qualitative summary **not** in repo; **no** `docs/psic_submission/` on GitHub |
| **Historical (`origin/main` @ `1937c8e` file snapshots only)** | `testing_summary.md` reported **155** tests; README **“25 lessons…”** — superseded since **`007115b`** |
| **Production (pipscioly.vercel.app)** | Guest config spot-check (2026-12-21): `aiAvailable: false`; **deployed Git SHA UNVERIFIED** (see [production_spotcheck](../evidence/validation/production_spotcheck_2026-12-21.md)) |
| **ORISE manuscript (Markdown)** | Authoritative source: `Pip_PSIC_11page_Assembly.md` in untracked packet; binary PDF/HTML exports are **separate** artifacts — update in a dedicated export pass |

---

## Verified technical baseline (repro @ `1937c8e`, runs on 2026-12-21)

| Check | Result |
|-------|--------|
| `npm test` | **170/170** automated tests (**not** student outcomes) |
| `npm run benchmark` | **44/44** synthetic development cases |
| `npm run benchmark:holdout` | **16/16** synthetic diagnostic regression (**historical baseline 10/16**) |
| Independent eval (wave 1, frozen labels) | **27/30** re-score on same 30 synthetic examples; misses **N002**, **N005**, **N027** |
| Wave 2 candidates | **35** rows; **0** independent labels — **no** accuracy metric |
| Catalog | **23** event lessons + **2** full-server interactives; guest interactive = **`series`** only |

---

## Manuscript and export artifacts (classification only)

| Artifact | Role | Sync with assembly? |
|----------|------|---------------------|
| `Pip_PSIC_11page_Assembly.md` | **Authoritative** ORISE prose (Markdown) | — |
| `Pip_PSIC_Submission.html` | Print HTML (regenerate from assembly) | Re-sync when assembly changes |
| `Pip_PSIC_Submission.pdf` | ORISE portal binary | **Separate export workflow** — not audited in this Markdown pass |
| Quote archives (`*_archive_*`, `Draft_2`, video v3) | **Restricted** | Do not publish on public GitHub |

---

## Link hygiene

- [claims_and_evidence.md](../evidence/claims_and_evidence.md) **E-PROD-01:** links to [production_spotcheck_2026-12-21.md](../evidence/validation/production_spotcheck_2026-12-21.md) on `origin/main` since **`007115b`**.  
- `interview_inventory.md`, `LEARNING_REFLECTION.md`, `docs/research/findings/*`: **gitignored** — not on public GitHub; do not link from public evidence.  
- Run `node docs/psic_submission/scripts/validate_markdown_links.mjs` after Markdown edits (gitignored targets may **warn** without being public broken links).

Publication detail: [PUBLICATION_MANIFEST.md](./PUBLICATION_MANIFEST.md)  
AI tools worksheet: [AI_DISCLOSURE_PRE_SUBMISSION.md](./AI_DISCLOSURE_PRE_SUBMISSION.md)

---

## Blockers (Akshara only)

1. **PENDING AKSHARA CONFIRMATION:** Vercel production deployment Git SHA **or** explicit retention of **UNVERIFIED** wording.  
2. ORISE demonstration **video URL** (public, no password): **https://youtu.be/Ei0oKN03DNs** (on assembly title page; re-export PDF if needed).  
3. **PENDING AKSHARA CONFIRMATION:** Video recorder/editor, spoken-narration AI polish, and any Fireworks/Deepgram in filmed segments ([AI_DISCLOSURE_PRE_SUBMISSION.md](./AI_DISCLOSURE_PRE_SUBMISSION.md) §3)—**DeepSeek artwork is confirmed** in assembly.  
4. Approve [PUBLICATION_MANIFEST.md](./PUBLICATION_MANIFEST.md) classifications before any GitHub publication of `docs/psic_submission/` (assembly includes **one** authorized student quotation in GitHub/ORISE/video scope per researcher confirmation—not other interview text).

---

## Post-publication verification (when you commit/push)

```sh
cd scioly_app_psic
git fetch origin && git rev-parse HEAD origin/main
git show origin/main:docs/evidence/testing_summary.md | rg '170|155'
git show origin/main:README.md | rg '23 event|25 lesson'
test -f docs/evidence/validation/production_spotcheck_2026-12-21.md && echo spotcheck OK
node docs/psic_submission/scripts/validate_markdown_links.mjs
npm test && npm run benchmark && npm run benchmark:holdout
```

---

## Git policy record

No stage, commit, push, deploy, branch switch, reset, or history rewrite in this pass.