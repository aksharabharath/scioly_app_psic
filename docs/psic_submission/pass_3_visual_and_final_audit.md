# Pass 3 — Visual production and final submission review

**Date:** 2026-12-21 (updated for **11-page** ORISE limit)  
**Closure note (2026-12-21):** `Pip_PSIC_Submission.pdf` now exists in this folder (11 pages per closure verification); §3 “PDF not generated” below reflects **Pass 3 audit time**, not current packet state—see [EVIDENCE_INDEX.md](./EVIDENCE_INDEX.md).  
**Audit commit (historical):** `0fbf9a72adec13b9a88ffc46cce92bc471d2428d`  
**PSIC submission commit:** `1937c8e338ecad011c16cdd7098082c4a9d2b429` — reproducible evidence deltas documented in [pass_1_supplement_submission_1937c8e.md](./pass_1_supplement_submission_1937c8e.md) (**not** a formal Pass 3 rerun).  
**Note:** Historical snapshot—`157` tests and §6 rows in this file reflect `0fbf9a7` only. Submission packet uses **170** `npm test` at `1937c8e` (see supplement and `docs/evidence/testing_summary.md`).  
**Manuscript:** `Pip_PSIC_Draft_2.md` → condense to **`Pip_PSIC_11page_Assembly.md`** per [`final_pdf_production_plan.md`](./final_pdf_production_plan.md)  
**Page limit:** [ORISE Standard Track](https://orise.orau.gov/si-challenge/complete-the-challenge/requirements.html) — title + **10 body pages**, **≥12 pt**, **≤30 MB**

---

## 1. Visual asset inventory

**Reconciled total under `assets/`:** **29 files** (8 screenshots + 10 `.mmd` + 10 diagram `.png` + 1 `.svg`). See production plan §E.

| Asset | Path | Status | Used on PDF page(s) — **11-page plan** |
|-------|------|--------|----------------------------------------|
| Fig 1 Same answer / reasoning | `assets/fig_01_*.mmd` + `.png` | **Rendered** | Body **2** |
| Fig 2 Research sample | `assets/fig_02_*.mmd` + `.png` | **Rendered** | **Omit** (table in prose) / video |
| Fig 3 Platform scope | `assets/fig_03_*.mmd` + `.png` | **Rendered** | Body **3** optional |
| Fig 4 Learning workflow | `assets/fig_04_*.mmd` + `.png` | **Rendered** | Body **5** |
| Fig 9 Architecture | `assets/fig_09_*.mmd` + `.png` | **Rendered** | Body **4** |
| Fig 10 Classifier flow | `assets/fig_10_*.mmd` + `.png` | **Rendered** | Body **4** |
| Fig 11 Series circuit | `assets/fig_11_series_circuit.svg` | **Created** (SVG) | **Omit** (equations in prose p.5) |
| Fig 12 Dev timeline | `assets/fig_12_*.mmd` + `.png` | **Rendered** | **Video only** |
| Fig 13 Benchmarks | `assets/fig_13_*.mmd` + `.png` | **Rendered** | Body **6** |
| Fig 14 Privacy flows | `assets/fig_14_*.mmd` + `.png` | **Rendered** | Body **7** *or* screenshot |
| Fig 15 Roadmap | `assets/fig_15_*.mmd` + `.png` | **Rendered** | **Video only** |
| Screenshots S1–S8 | `assets/screenshots/s01_*.png` … `s08_*.png` | **Captured** (2026-12-21) | **s05** p.5; **s08** *or* fig_14 p.7; rest → **video** |

**Render note:** Ten `.mmd` diagrams were exported to matching `.png` files via `npx @mermaid-js/mermaid-cli@12.2.0` (white background). Embed PNG/SVG in Pandoc or Word before final layout.

**Styling:** SVG Fig 11 uses navy/teal palette per blueprint. Apply same theme when rasterizing Mermaid.

---

## 2. Screenshot capture checklist (action required)

See [`screenshot_capture_guide.md`](./screenshot_capture_guide.md) (all 8 captured); PDF embed list in `final_pdf_production_plan.md` §D–F.

**Summary — must capture on https://pipscioly.vercel.app (desktop ~1280px):**

| ID | State |
|----|--------|
| S1 | Landing |
| S2 | Guest catalog |
| S3 | Guest acknowledgment dialog |
| S4 | Initial predict (no meters) |
| S5 | Explanation + feedback |
| S6 | Meters at 0.20 A |
| S7 | Modified circuit 0.15 A |
| S8 | Privacy notice |

**Do not** substitute mockups. Crop browser chrome; ensure no PII.

---

## 3. PDF generation status

| Step | Status |
|------|--------|
| `pandoc` installed | **No** |
| In-repo PDF script | **None found** |
| `Pip_PSIC_Final_Review.pdf` | **Not generated** |
| `Pip_PSIC_Final_Review.docx` | **Not generated** |

**Recommended pipeline (student machine):**

```bash
# Install pandoc if needed; render mermaid assets first
cd docs/psic_submission/assets
for f in fig_*.mmd; do mmdc -i "$f" -o "${f%.mmd}.png" -b white; done

# Example pandoc (adjust template/fonts)
cd ..
pandoc Pip_PSIC_11page_Assembly.md -o Pip_PSIC_Final_Review.pdf \
  --pdf-engine=xelatex -V geometry:margin=1in -V fontsize=12pt
```

---

## 4. Page-by-page visual inspection

| Page | Inspection |
|------|------------|
| Title + body 1–10 (11 total) | **Not performed** — no rendered PDF exists |

**Claim:** Visual page review is **incomplete** until PDF is built and rasterized for inspection.

---

## 5. Remaining placeholders in manuscript

- **Title page:** Akshara Bharath, American High School, Grade 10 — **VERIFIED**; Caroline Jeyadoss, American High School (Team Leader) — **VERIFIED** (2026-12-21)  
- **Page 8 Team Leader support** — **VERIFIED** (user text in `final_pdf_production_plan.md` page 8)  
- **Screenshots:** captured — embed paths in assembly per `final_pdf_production_plan.md` §B  
- **Diagram PNGs:** rendered for fig_01–04, 09–10, 12–15; **fig_11** use **SVG** only  
- ORISE demonstration video URL on title page: **https://youtu.be/Ei0oKN03DNs**  
- Fig 12 — **video only** in 11-page plan (dates optional for video b-roll)

---

## 6. Factual consistency audit (draft vs evidence)

| Topic | Draft | Pass 1 / repo | Match |
|-------|-------|---------------|-------|
| Commit | `0fbf9a7` (Pass 3 audit era) | Submission evidence @ `1937c8e` (see supplement) | **Historical** — not current `origin/main` tip (`1e7a035`) |
| 23 lessons | Stated | `olympiad.js` | Yes |
| Guest Series only | Stated | `app.js` | Yes |
| Classifier | Rule-based | `grading.mjs` | Yes |
| Circuit math | 0.20 / 0.15 A | `diagram.js` + tests | Yes |
| AI guest prod | `aiAvailable: false` | Spot-check | Yes (deploy SHA not verified) |
| 27/30 | Labeled re-score | `run_independent_evaluation` | Yes |
| Turso not Supabase | Stated | `accounts` docs | Yes |
| Coach date | Not recorded | Private file | Yes |
| Student 2026-12-14 | Stated | Private file | Yes |
| Quotes | Verbatim in draft | Private file | Yes |
| Caroline Jeyadoss TL, American High School | Acknowledgements / title page | **User-verified** 2026-12-21 | Yes |
| 157 tests | Stated | `npm test` re-run 2026-12-21 | **Verify count line** in CI output |

---

## 7. Video coordination (complementary content)

| Video should emphasize | PDF owns (avoid duplicating at length) |
|------------------------|----------------------------------------|
| Landing, catalog, guest notice, predict w/o meters, 0.15 A change | Condensed architecture + classifier **figures** (p.4) |
| Full demo click-through | One screenshot (s05) + workflow fig (p.5) |
| Second student quote, coach themes | One quote + compact research disclaimer (p.2, p.8) |
| Timeline, roadmap, Fig 11 circuit walkthrough | Benchmark chart + synthetic vs research labels (p.6) |
| Privacy modal scroll | One privacy visual (p.7) |

**Agreed facts for both:** 23 events/lessons; guest text-only Series path; deterministic classifier; optional AI off on guest; no learning-gain claims; 27/30 is re-score.

---

## 8. Submission blockers

1. Write **`Pip_PSIC_11page_Assembly.md`** (≤10 body pages at 12 pt).  
2. **Video URL** on title page / references.  
3. **PDF/DOCX build** (install pandoc or school template; verify **11-page** count).  
4. **UNVERIFIED:** Confirm Vercel production deploy Git SHA or document differences vs reproducibility commit `1937c8e`.  
5. Optional: rasterize PDF and **visually inspect each page** (figure legibility at 12 pt captions).

---

## 9. Submission-ready determination

**Assembly-ready; export not yet done** (see `final_pdf_production_plan.md`).

Deliverables present:

- Planning audits, `Pip_PSIC_Draft_2.md`, `final_pdf_production_plan.md`  
- Diagram PNG/SVG under `assets/`; **8 production screenshots**

Still missing for **submitted PDF packet:**

- `Pip_PSIC_11page_Assembly.md` with **selective** figure embeds (§D), pandoc/LaTeX export, **11-page** QA, video URL, TL affiliation, optional deploy SHA.

---

*End Pass 3.*