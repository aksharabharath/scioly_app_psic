# Final submission readiness checklist — Pip PSIC (2026-12-22)

**Audit type:** Read-only Phase 7 (no code, classifier, deploy, or git writes).  
**Primary upload artifact:** `docs/psic_submission/Pip_PSIC_Submission.pdf`  
**Official requirements (project citation):** [ORISE SI Challenge — Requirements](https://orise.orau.gov/si-challenge/complete-the-challenge/requirements.html) — **Standard Track (Student)** per `final_pdf_production_plan.md`.

**Status legend:** **COMPLETE** · **PENDING** (user action) · **UNVERIFIED** (could not confirm) · **NOT APPLICABLE**

---

## 1. Verified completed requirements

| Item | Status | Evidence (this audit) |
|------|--------|------------------------|
| 11-page PDF export | **COMPLETE** | `Pip_PSIC_Submission.pdf` = **11** pages; `node docs/psic_submission/scripts/export_psic_pdf.mjs` → **QA PASSED**, `issues: []` |
| PDF size under 30 MB | **COMPLETE** | ~**1.01 MB** (1,006,746 bytes) |
| Embedded PDF body font ≥12 pt (automated) | **COMPLETE** | Export QA: min span **12.42 pt**, **0** spans below 12 pt |
| Wave 2 completed — **V1**, **18/35** | **COMPLETE** | Assembly §3.3 table; PDF/HTML text layer |
| Wave 3 frozen — **V2**, **19/45 (42.2%)** | **COMPLETE** | Assembly, PDF, HTML, `claims_and_evidence.md` E-BENCH-08 |
| Always-`unclear` baseline **40.0%** | **COMPLETE** | Wave 3 row in §3.3 table (PDF/HTML) |
| Wave 3 abstention **97.8%** | **COMPLETE** | Same |
| Synthetic + **1 reviewer** limitations | **COMPLETE** | Wave 3 limitation cell; limitations table; no student-validation claims |
| Dev **16/16** fixture ≠ independent eval | **COMPLETE** | §3.3 table + limitations |
| App commit **`1937c8e`** vs classifier eval **`91e9d5c`** distinguished | **COMPLETE** | Summary, §3.3 footnote, EVIDENCE_INDEX, claims commit map |
| No stale “Wave 2 pending / await labels” in primary artifacts | **COMPLETE** | Grep clean on `Pip_PSIC_11page_Assembly.md`, `Pip_PSIC_Submission.html`, video v4 |
| HTML regenerated from assembly (evaluation prose) | **COMPLETE** | HTML contains same wave metrics as PDF spot-check |
| Evidence index lists Wave 1–3 artifacts | **COMPLETE** | `EVIDENCE_INDEX.md` |
| Production guest config spot-check (2026-12-21) | **COMPLETE** | `production_spotcheck_2026-12-21.md`; live `GET /api/guest/config` **2026-12-22** still shows `aiAvailable: false` |
| DeepSeek artwork disclosure (written + script) | **COMPLETE** | Assembly §7; video v4 reflection; `AI_DISCLOSURE_PRE_SUBMISSION.md` |
| Title page includes **VIDEO URL** label | **COMPLETE** | PDF page 1 text layer contains `VIDEO URL` + `Akshara Bharath` |

---

## 2. User-dependent remaining actions

| Item | Status | Owner | Notes |
|------|--------|-------|-------|
| **Public demonstration video URL** on title page | **COMPLETE** (source) | Akshara | [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) in `Pip_PSIC_11page_Assembly.md` / HTML — re-export PDF if binary still shows a placeholder |
| **Film and export** demonstration video | **COMPLETE** (hosted) | Akshara | Public URL above; script: `Pip_PSIC_Video_Script_v4.md` |
| **Timed appendix read** before final export | **PENDING** | Akshara | **483** words ≈ **3:27 @ 140 wpm** (~2 s over internal 3:25 target—optional micro-trim or pace) |
| **Screen recorder / editor** names for disclosure | **PENDING** | Akshara | Assembly §7 + video Cat **E**; speak on camera only after confirmed (`AI_DISCLOSURE_PRE_SUBMISSION.md` §3) |
| **Student on camera** | **PENDING** | Akshara | Default **coach-only**; optional student block requires permission checklist in video script |
| **One verbatim student quotation** (if kept in PDF §2) | **PENDING** | Akshara | Script checklist: permission scoped to **that line** across ORISE PDF, video, GitHub |
| **Manual PDF visual QA** (human eyes) | **PENDING** | Akshara | See `PDF_VISUAL_QA_CHECKLIST.md`; automated QA ≠ legibility sign-off |
| **ORISE portal upload** | **PENDING** | Akshara + Team Leader | Submit PDF + video per portal workflow (**UNCONFIRMED** exact upload UI steps) |
| **Team Leader review** | **PENDING** | Caroline Jeyadoss | Registration/support role in assembly; **UNCONFIRMED** whether ORISE requires TL digital approval beyond student upload |

---

## 3. Technical items that remain unverified

| Item | Status | What was tried | Result |
|------|--------|----------------|--------|
| **Production deploy Git SHA** vs `1937c8e` | **UNVERIFIED** | `GET /api/guest/config` (no SHA in headers/JSON); `vercel inspect https://pipscioly.vercel.app` (CLI **54.20.1**, authenticated) | Production alias **Ready**; deployment `dpl_GbXJ4TvW8uzSLEYJxtc1BUBD8xV9`; **no git commit metadata** in inspect JSON; **do not infer** SHA from local `HEAD` |
| Local repo `HEAD` at audit time | **UNVERIFIED** for production | `git rev-parse HEAD` → **`91e9d5c`** (classifier eval commit) | Submission **correctly** cites **`1937c8e`** for app/tests reproducibility—not current `HEAD` |
| Post–Dec-21 production behavior drift | **UNVERIFIED** | Config API only (not full UI re-spotcheck) | `aiAvailable: false` still true; meters/feedback strings not re-checked in this audit |
| ORISE portal file naming / extra forms | **UNCONFIRMED** | Only project crosswalk in `final_pdf_production_plan.md` | Confirm on live requirements page before upload |
| Whether ORISE mandates **separate** AI/tool attestation form | **UNCONFIRMED** | Disclosures embedded in PDF §7 + video script | Read current ORISE instructions at upload time |

---

## 4. Required files to upload

| Deliverable | Status | Exact filename / location | Format |
|-------------|--------|---------------------------|--------|
| Written submission | **COMPLETE** (re-export PDF after URL edit if needed) | `docs/psic_submission/Pip_PSIC_Submission.pdf` | PDF, **11** pages, ≤30 MB |
| Demonstration video | **COMPLETE** (hosted) | [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) on title page | ≤**4 minutes** per project docs / script (**UNCONFIRMED** against live ORISE text in this audit) |
| Source repository (if requested by judges) | **COMPLETE** (exists) | `https://github.com/aksharabharath/scioly_app_psic` @ cited **`1937c8e`** for submission claims | Public link in PDF §7 |

**Do not upload unless explicitly required:** `Pip_PSIC_Submission.html`, draft archives, Phase audit markdown, or private interview files (`PUBLICATION_MANIFEST.md`).

---

## 5. Exact final filenames (workspace)

Use these paths for the submission packet:

| Role | Path |
|------|------|
| **ORISE PDF upload** | `/Users/radha/scioly-pip/scioly_app_psic/docs/psic_submission/Pip_PSIC_Submission.pdf` |
| Manuscript source (if judges ask) | `docs/psic_submission/Pip_PSIC_11page_Assembly.md` |
| Filming script | `docs/psic_submission/Pip_PSIC_Video_Script_v4.md` |
| Evidence map | `docs/psic_submission/EVIDENCE_INDEX.md` |
| Wave 3 JSON (supporting) | `docs/evidence/validation/results/classifier_eval_wave3_2026-12-22.json` |
| Wave 2 locked JSON | `docs/evidence/validation/results/classifier_eval_wave2_2026-12-22_reviewer_labels_locked.json` |

---

## 6. Submission risks and unresolved questions

| Risk | Severity | Mitigation |
|------|----------|------------|
| Title page PDF binary still shows **placeholder** after URL added to source | **Medium** | Re-export `Pip_PSIC_Submission.pdf` from updated assembly/HTML |
| Production may not run **`1937c8e`** code | **Medium** (disclosed) | Submission already states deploy SHA **UNVERIFIED**; optional post-film spotcheck |
| Video narration **~2 s** over internal 3:25 @ 140 wpm | **Low** | Trim or pace; total with B-roll still within **3:55** target |
| Historical docs (Phase 4 audits, archives) mention old “Wave 2 pending” | **Low** | Not upload artifacts; ignore for portal |
| Single student quotation + video + GitHub permission scope | **Medium** | Confirm checklist before filming |
| Classifier results are weak (42.2%) | **N/A (intentional)** | Already disclosed with baseline/abstention; not a blocker |

**Unresolved questions for Akshara / Team Leader:**

1. Final public **YouTube** URL for ORISE title page: **https://youtu.be/Ei0oKN03DNs** (confirm PDF export matches).  
2. Names of **recorder** and **editor** for §7 and optional on-camera disclosure?  
3. Will the video include **any** student voice or only coach/testing narrative?  
4. Does ORISE require uploading the video file **and** a link, or link only? (**UNCONFIRMED**)

---

## 7. Video script snapshot (read-only)

| Metric | Value |
|--------|--------|
| Canonical spoken words | **483** |
| @ 140 wpm | **~3:27** (207 s) |
| @ 155 wpm | **~3:07** (187 s) |
| Export target (with demo footage) | **~3:45–3:55** (script model) |
| Video URL in script | **Not in script** — title page / assembly: [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) |
| Recorder/editor on camera | **PENDING** (Cat E) |
| Student anecdote default | **Off camera** unless permission checked |

---

## 8. Commit reference card (do not merge)

| Purpose | SHA | Role |
|---------|-----|------|
| Application, `npm test`, dev/diag benchmarks cited in PDF | `1937c8e338ecad011c16cdd7098082c4a9d2b429` | Submission reproducibility |
| Frozen **Classifier V2** Wave 3 evaluation | `91e9d5c3eeb01b646bd86a739854d1e79a505730` | Eval only; `grading.mjs` hash in Wave 3 JSON |
| Live Vercel production commit | **UNVERIFIED** | Config/behavior spot-checked; SHA not in API or Vercel inspect metadata |

---

## 9. Overall readiness verdict

| Area | Verdict |
|------|---------|
| Written PDF (content + page count + automated QA) | **READY** (re-export PDF if title page binary predates URL) |
| Evaluation honesty (Waves 1–3) | **READY** |
| Demonstration video | **READY** (hosted at [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs)) |
| Tool / permission confirmations | **PARTIAL** (DeepSeek artwork confirmed; recorder/editor pending) |
| Production deploy parity with `1937c8e` | **UNVERIFIED** (explicitly disclosed in submission) |

**Bottom line:** Pip’s **public demonstration video** is at [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) on the assembly title page. **Re-export the PDF** if the on-disk binary still shows a placeholder, then run a **final human PDF preview** before ORISE upload.

---

*Generated: 2026-12-22 (Phase 7). Re-run `export_psic_pdf.mjs` after any assembly change before upload.*