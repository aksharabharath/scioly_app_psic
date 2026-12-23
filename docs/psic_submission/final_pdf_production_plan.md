# Final PDF production plan — Pip PSIC 2027 Standard Track (11-page compliant)

**Planning audit date:** 2026-12-21 (revised for page limit)  
**Supersedes for submission text:** [Pip_PSIC_11page_Assembly.md](./Pip_PSIC_11page_Assembly.md) + exported [Pip_PSIC_Submission.pdf](./Pip_PSIC_Submission.pdf). This plan may cite older SHAs in places—prefer assembly + `1937c8e` for competition claims.  
**Official requirements:** [ORISE SI Challenge — Requirements](https://orise.orau.gov/si-challenge/complete-the-challenge/requirements.html) — **Standard Track (Student):** one PDF, **title page + max 10 pages (11 total)**, **≥12 pt** body font, **≤30 MB**  
**Submission evidence commit:** `1937c8e338ecad011c16cdd7098082c4a9d2b429`  
**Manuscript source material:** `Pip_PSIC_Draft_2.md` (must be **condensed/restructured**, not pasted at 17-page length)  
**Supersedes:** prior 17-page blueprint in `pass_2_page_blueprint.md` (retained as archive detail only)

---

## A. Compliance crosswalk (ORISE Standard Track)

| ORISE-required element | Pip 11-page location |
|------------------------|----------------------|
| Title page (title, team members, schools/grades, TL school/community group, video link) | **Title page** |
| Summary (max **one** page) | **Page 1** |
| The Objective (problem, motivation, evidence) | **Page 2** (with research) |
| The Solution (SI tools, methods, creativity, alternatives) | **Page 3** (+ Pip scope) |
| Safety (physical/emotional safety, data security) | **Page 7** (with limitations) |
| Learning Achievements (roles, challenges, TL support, verify SI outputs, research) | **Page 8** |
| Next Steps (3 more weeks; regional changes; deployability) | **Page 9** |
| References and Acknowledgements | **Page 10** |

**Pip extensions (fit inside pages 3–7, not extra pages):** System architecture & SI methods (page 4), demonstration case study (page 5), testing/validation (page 6).

**Typography:** Final PDF **≥12 pt** for body, tables, and figure captions; no sub-12 pt tricks. Figure images may contain smaller baked-in diagram text—prefer diagrams with readable labels at print size (~4–5 in wide max).

**File size:** Embeds **6–7** figures (not all 17 assets); expected **well under 30 MB**.

---

## B. Title page (not counted in 10 body pages)

| Field | Content | Status |
|-------|---------|--------|
| **Project title** | Pip: Reasoning-First Science Olympiad Practice *(or registration title)* | **PLANNED** |
| **Student** | **Akshara Bharath** — American High School — **Grade 10** | **VERIFIED** (user + private docs) |
| **Team Leader** | **Caroline Jeyadoss** — **American High School** | **VERIFIED** (user confirmation 2026-12-21; matches student school on registration) |
| **Video link** | [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) | Public, no password |
| **Figures** | None | |
| **Font** | ≥12 pt | |

**Space:** Full one sheet; no body prose.

---

## C. Eleven-page blueprint (1 title + 10 body)

*Approximate space assumes US Letter, 1″ margins, 12 pt, single column. “~X words” is guidance for assembly.*

### Page 1 — Summary (**maximum one page**)

| | |
|--|--|
| **Purpose** | Standalone overview; ORISE summary prompts. |
| **Content (~400–500 words, no figure if tight)** | Goal: reasoning-first Division B practice; Series Circuits guest demo. Who benefits: SciOly students between coach sessions. How SI helps: optional AI gated off on public guest; **deterministic rules** as primary demonstrated method. Methods/platforms: browser app, Vercel guest API, `grading.mjs`, browser circuit math. Responsible use: local rules default, privacy notice, no COPPA/FERPA claims. Scope: **23** lessons; guest interactive = Series only. Evidence tiers in **one sentence each**: synthetic benchmarks (44/44, 16/16; 10/30→27/30 **re-score**), **170** tests (`1937c8e`, 2026-12-21), **n=2** qualitative (not efficacy). |
| **Figure** | **None preferred** (stay within 1 page). Optional: none. |
| **Sources** | Draft exec summary; ORISE prompts |
| **Video overlap** | Motivation story, live demo hook → **video** |
| **Ready?** | **PLANNED** — must trim vs Draft_2 exec |

---

### Page 2 — Objective and Problem

| | |
|--|--|
| **Content (~350 words + figure)** | Same wrong answer / different reasoning (problem). SciOly practice gap (answer-key fixing). Coach-reported pattern (paraphrase, **coach interview 2026-12-07** team-confirmed). Student need: feedback on thinking (1 quote max here). Research table: **1 coach** paraphrase + **1 student** retrospective **2026-12-14** — **not** representative. Motivation: Division B transfer, coach bandwidth. |
| **Figure** | **Fig A:** `assets/fig_01_same_answer_different_reasoning.png` — **~28% page height**, full width |
| **Omit / video** | Long coach Q1–9 detail; second student quote block → page 8 or video |
| **Ready?** | **VERIFIED** facts |

---

### Page 3 — Proposed Solution

| | |
|--|--|
| **Content (~450 words)** | Pip: elicit explanations → classify → feedback + circuit lab. **Why not only MC/AI:** conservative rules, auditable; AI optional and **off** on guest prod. Alternatives tried: correctness-only practice, unconstrained AI (coach concerns). SI creativity: rule engine + interactive simulation, not ML classifier for demo. **23** lessons; guest **text-only** Series path; Turso/SQLite accounts separate. Deployment: pipscioly.vercel.app. Commit `0fbf9a7` cited once. |
| **Figure** | **None** (text-dense) OR **Fig B:** `fig_03_platform_scope.png` **only if** ≤22% height after edit — else omit |
| **Video** | Full catalog browse, sign-in flows |
| **Ready?** | **PLANNED** |

---

### Page 4 — System Architecture and SI Methods

| | |
|--|--|
| **Content (~300 words)** | Guest path: browser → `POST /api/guest/diagnose` → `classifyLocally` → JSON; meters in `diagram.js`. Signed-in: Turso/SQLite dashed. Optional Fireworks/dashed voice **not** guest demo. Classifier: categories (`uses-current`, `near-battery`, `same-path`, `unclear`); negation/conflict→unclear; **not ML**. |
| **Figures** | **Fig C:** `fig_09_system_architecture.png` — **~42% height** · **Fig D:** `fig_10_classifier_flow.png` — **~38% height** |
| **Omit** | Full API file list; signed-in voice architecture |
| **Video** | Narrated architecture tour |
| **Ready?** | **VERIFIED** |

---

### Page 5 — Demonstration and Learning Experience

| | |
|--|--|
| **Content (~280 words)** | Series stages: predict → compare → switch. Demo explanation: `A, because the resistor uses up some current.` → `uses-current`, local rules, Pip feedback string. Science: \(I=V/(R_1+R_2)\); **6 V**, **10+20 Ω→0.20 A**; **10+30 Ω→0.15 A**; meters after first grade. |
| **Figures** | **Fig E:** `fig_04_learning_workflow.png` — **~25% height** · **Fig F:** `screenshots/s05_explanation_feedback.png` — **~45% width**, shows explanation + feedback + meters at **0.20 A** (accept minor bottom clip) |
| **Omit from PDF** | `s04` (predict)—describe in prose; `s06`/`s07`—numeric results in text on p.5–6; `s03` guest notice → video |
| **Video** | Full click-through predict without meters; 0.15 A resistor change |
| **Ready?** | **PLANNED** |

---

### Page 6 — Testing and Validation

| | |
|--|--|
| **Content (~320 words + figure)** | **Synthetic:** 44/44 dev (tuned), 16/16 diagnostic regression, independent 30: **10/30** then **27/30 re-score same 30** — **not holdout**. **170** `npm test` @ `1937c8e` (Playwright separate). **Student research ≠** benchmark accuracy. **No learning gains.** N002, N005, N027 one-line each. |
| **Figure** | **Fig G:** `fig_13_benchmark_results.png` — **~48% height** |
| **Omit** | Full mismatch essay; development timeline |
| **Video** | Benchmark story, honesty about re-score |
| **Ready?** | **VERIFIED** |

---

### Page 7 — Safety, Limitations, and Error Analysis

| | |
|--|--|
| **Content (~320 words)** | ORISE **Safety:** emotional safety (no PII in explanations; student-safe copy); physical N/A for software. Data: guest POST to Vercel; **no** guest answer DB persistence; **logs may exist**; not on-device-only. Optional AI/voice gated. No COPPA/FERPA. Limitations: n=1 student, analogy gaps (N002/N005/N027), deploy SHA unverified. |
| **Figure** | **Fig H:** `screenshots/s08_privacy_dialog.png` — **~40% height** (guest §A visible; caption notes truncated last bullet) **OR** `fig_14_privacy_data_flow.png` if screenshot too tall—**pick one** |
| **Video** | Full privacy dialog scroll |
| **Ready?** | **PLANNED** |

---

### Page 8 — Learning Achievements and Reflection

| | |
|--|--|
| **Content (~450 words)** | **Roles:** Software development and implementation — **Akshara Bharath** (solo student developer). **Team Leader (approved wording):** Caroline Jeyadoss provided registration and administrative support, helped coordinate the testing process, and offered guidance on conducting student interviews. Software development and technical implementation were completed independently by the student. Also cover: tools (Cursor, Codex, ChatGPT) with human verification of science/rules; **[AKSHARA CONFIRMATION REQUIRED]** artwork/video tools; challenges (rule iteration, guest UX, vocabulary feedback); verify SI outputs (synthetic suites + manual review; guest `source:local`); research (coach paraphrase + student paraphrased themes plus **one** authorized verbatim quotation in public assembly per researcher confirmation); reflection on rules vs vocabulary/visual gaps. |
| **Figure** | **None** (text-only) |
| **Video** | Personal story, second quote |
| **Ready?** | **VERIFIED** (TL support text user-provided 2026-12-21) |

---

### Page 9 — Next Steps and Feasibility

| | |
|--|--|
| **Content (~400 words)** | +3 weeks: pattern policy (N002/N005/N027), fresh holdout set, small-n usability, Fig-quality screenshots in video. Regional: broader guest lessons, learning-outcome study, optional AI eval with opt-in. Deployability: Vercel + Turso; production accounts config. Viability: demo live; efficacy not proven. Feasibility via video (4 min). |
| **Figure** | **None** — roadmap diagram (`fig_15`) → **video / omitted** |
| **Ready?** | **PLANNED** |

---

### Page 10 — References and Acknowledgements

| | |
|--|--|
| **Content (~200–300 words + list)** | pipscioly.vercel.app · github.com/aksharabharath/scioly_app_psic @ `0fbf9a7` · SOinc 2027 Division B events URL · OpenStax (optional, if circuit cited) · Tools: Cursor, Codex, ChatGPT · Caroline Jeyadoss, American High School (Team Leader) · De-identified coach/student participants · **Video URL** (repeat from title page) |
| **Figure** | None |
| **Ready?** | **YES** — [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) on title page |

---

## D. Selected figures for PDF (6–8 embedded)

| Fig | Asset | Page | In PDF? |
|-----|-------|------|---------|
| A | `fig_01_same_answer_different_reasoning.png` | 2 | **Yes** |
| B | `fig_03_platform_scope.png` | 3 | **Optional** (omit if over page) |
| C | `fig_09_system_architecture.png` | 4 | **Yes** |
| D | `fig_10_classifier_flow.png` | 4 | **Yes** |
| E | `fig_04_learning_workflow.png` | 5 | **Yes** |
| F | `screenshots/s05_explanation_feedback.png` | 5 | **Yes** |
| G | `fig_13_benchmark_results.png` | 6 | **Yes** |
| H | `s08_privacy_dialog.png` *or* `fig_14_privacy_data_flow.png` | 7 | **Yes** (one only) |

**Total embedded:** **7–8** images (typical **~6–8 MB** PNG; **≪30 MB**).

---

## E. Asset inventory (reconciled counts)

| Category | Count | Notes |
|----------|------:|-------|
| Production screenshots (`screenshots/*.png`) | **8** | All retained on disk; **1–2** used in PDF |
| Mermaid source (`.mmd`) | **10** | Authoring sources |
| Rendered diagram (`.png`) | **10** | Includes pairs with `.mmd` |
| Circuit diagram (`.svg`) | **1** | `fig_11` — **omit from 11-page PDF** (formula in prose on p.5) |
| **Total files under `assets/`** | **29** | 8 + 10 + 10 + 1 = **29** (screenshots counted once in subfolder) |
| Capture script | **1** | `scripts/capture-psic-production-screenshots.playwright.mjs` (not embedded) |

**Not duplicate errors:** Each `fig_XX.png` pairs with `fig_XX.mmd`; both kept for regeneration.

**PDF vs archive:** **29 artifacts** support submission and video; **≤8** ship in the PDF.

---

## F. Content better covered in video (omit or minimize in PDF)

| Topic | Why video |
|-------|-----------|
| Landing / guest CTA (`s01`) | Story opening |
| Guest notice modal (`s03`) | Live acknowledgment |
| Predict screen without meters (`s04`) | Demonstration beat |
| Catalog browse (`s02`) | Scope pan |
| Resistor change **0.15 A** (`s07`) | Hands-on moment |
| Duplicate meters shot (`s06`) | Redundant with `s05` text |
| Development timeline (`fig_12`) | Process montage |
| Roadmap (`fig_15`) | Closing forward look |
| Coach paraphrase depth | Spoken context |
| Architecture narration | Already on p.4 figure |
| Playwright / live coding | Not required in PDF |

---

## G. Material condensed from Draft_2 (not lost—merged or video)

| Former Draft_2 section | New home |
|------------------------|----------|
| Exec summary + problem | Page 1–2 |
| Research + requirements | Pages 2–3 (compressed) |
| Platform + catalog | Page 3 prose |
| Architecture + classifier | Page 4 |
| Learning experience + circuit science | Page 5 |
| Validation + limitations table | Pages 6–7 |
| Privacy flows diagram | Page 7 (one visual) |
| Development timeline | Omitted PDF / video |
| Reflection + future | Pages 8–9 |
| References | Page 10 |

**Cannot fit at 12 pt without harm:** Full 17-page Draft_2 verbatim; all eight screenshots; both architecture + privacy diagram + circuit SVG on separate pages; duplicate benchmark prose.

---

## H. Evidence checklist (unchanged facts — still **VERIFIED** at HEAD)

23 event lessons + 2 interactives · guest Series · rule classifier · 44/44 · 16/16 · 10/30 · 27/30 re-score · N002/N005/N027 · 170 tests · student **themes** (no public verbatim quotes) · coach paraphrase · Turso · guest diagnose · `aiAvailable: false` spot-check · no learning gains · no COPPA/FERPA.

---

## I. Placeholders register

| Item | Status |
|------|--------|
| Akshara Bharath, American High School, Grade 10 | **VERIFIED** for title page |
| Caroline Jeyadoss spelling | **VERIFIED** |
| Caroline Jeyadoss **affiliation** — American High School | **VERIFIED** (2026-12-21) |
| Video URL | [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) |
| Team Leader support narrative (page 8) | **VERIFIED** — see page 8 **approved wording** (2026-12-21) |
| `Pip_PSIC_11page_Assembly.md` | **WRITTEN** (2026-12-21; export QA pending) |
| Pandoc/LaTeX | **BLOCKED** until install approved |

---

## J. Document-production workflow (11-page)

1. Author **`Pip_PSIC_11page_Assembly.md`** — ORISE section headings, 12 pt stylesheet, figure embeds §D only.
2. Enforce **page 1 = summary only** (hard page break after).
3. Export via Pandoc/Word with **≥12 pt**; verify **11 pages** in viewer before upload.
4. Compress only if **>30 MB** (unlikely).
5. Visual QA every page (especially figure legibility at 12 pt captions).

---

## K. Pre-export checklist

- [ ] Title page complete (student, school, grade, TL name + **affiliation**, video placeholder)
- [ ] **10 body pages** — not 11 body
- [ ] Summary ≤ 1 page
- [ ] Font ≥ 12 pt throughout
- [ ] ≤8 figures embedded
- [ ] Synthetic vs student research distinguished on p.1 and p.6
- [ ] ORISE Safety + Learning + Next Steps addressed
- [ ] File size < 30 MB
- [ ] Video link works without password (when provided)

---

## L. Assembly readiness

| Status | Meaning |
|--------|---------|
| **Planning** | **VERIFIED** — 11-page structure aligned with ORISE |
| **Assembly** | **DRAFT COMPLETE** — `Pip_PSIC_11page_Assembly.md`; PDF export QA pending |
| **PDF export** | **BLOCKED** — toolchain + user fields |
| **Submission packet** | **READY** (re-export PDF if binary predates URL; title page fields otherwise ready) |

---

*End of 11-page production plan.*