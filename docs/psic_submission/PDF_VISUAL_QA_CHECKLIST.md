# PDF visual QA checklist (manual — Akshara)

**Status:** **Not complete** — agent cannot certify legibility or ORISE layout compliance.  
**Current submission PDF:** `Pip_PSIC_Submission.pdf` — **11** pages, **989,630** bytes, mtime **2026-12-21 21:12**.  
**QA PNG previews:** `_pdf_qa_pages/page-01.png` … `page-11.png` (1224×1584 px @ 2× render), same mtime bucket.  
**Synchronized draft (safe interim prose):** `Pip_PSIC_Submission_DRAFT_NOT_FINAL.pdf` — **995,429** bytes, **11** pages — **not for upload**.

> **Important:** Reconcile any **final** PDF binary against current assembly/HTML (paraphrased themes plus **one** researcher-confirmed student quotation in §2; Team Leader wording on page 8). Older exports may still carry superseded “themes only” or broader permission language. **Re-export final PDF only after your approval.**

---

## Automated read-only checks (2026-12-21)

| Check | Final PDF | Draft PDF |
|-------|-----------|-----------|
| Page count | 11 | 11 |
| Letter size (CSS) | Yes (`psic_print.css`) | Yes |
| PyMuPDF min span size (approx.) | **~9.23 pt** on multiple pages | **~8.72 pt** on some pages |
| ORISE ≥12 pt body | **Not verified compliant** | **Not verified compliant** |

Limitation: embedded font metrics in PDF text layers can under-report visual size; **your eye on PNGs/PDF viewer is authoritative**.

---

## Page-by-page manual inspection

For each page, open `_pdf_qa_pages/page-NN.png` **and** the PDF viewer side by side.

| Page | Section (expected) | Inspect for |
|------|-------------------|-------------|
| **1** | Title page | Names, school, TL, **video placeholder**, no Summary bleed |
| **2** | §1 Summary | Single-page summary; “Understanding responsible SI use”; no §2 overflow |
| **3** | §2 Objective | Coach paraphrase; **no uncleared student verbatim** (draft only) |
| **4** | §3 Solution intro | 23 lessons + guest Series scope |
| **5** | §3.1 Architecture | Figures 3–4 stack; readable captions |
| **6** | §3.2 Demo | Screenshots legible; no clipped meters |
| **7** | §3.3 Testing | 44/44, 16/16, 10/30→27/30 **re-score** wording; 170 tests |
| **8** | §4 Safety | Privacy screenshot; limitations table |
| **9** | §5 Reflection | Roles; no overstated student permission |
| **10** | §6 Next steps | Video URL placeholder if still present in text |
| **11** | §7 References | Citations, acknowledgements, video line |

### Global checks

- [ ] No clipped text or figures at margins  
- [ ] No unexpected blank or duplicate pages  
- [ ] Title-page demonstration video shows [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) (not a placeholder)  
- [ ] Footnotes/captions legible (watch for &lt;12 pt)  
- [ ] Math/symbols render (Ω, fractions if any)  
- [ ] Final PDF text matches **approved** permission and quote policy  

**Sign-off:** __________________ **Date:** __________