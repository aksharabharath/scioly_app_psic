# Claims and evidence — Presidential SI Challenge (Standard Track)

**Last updated:** 2026-12-22 (Pacific) — publication metadata aligned to current `origin/main` tip.
**Current `origin/main` tip:** `1e7a035547f1609c56bf6e4443d5135bd94f83c1` (`Add PSIC submission Mermaid source diagrams`)
**Batch A evidence publication:** `007115b6682a6803d541f396b5d8be6653e8d80e` (first public reconciliation of 170-test summary, spot-check, qualitative privacy wording)
**Batch A.1 documentation clarification:** `75fa8e1922a43a25fad3e2b0dfdc145a97e27325` (`docs: clarify Pip PSIC publication evidence`)
**Evidence reproducibility commit (tests/benchmarks cited below):** `1937c8e338ecad011c16cdd7098082c4a9d2b429`
**Purpose:** Trace PSIC-ready claims to verifiable evidence. **Not** a submission draft, video script, or legal opinion.

### Documentation date policy

Repository **documentation dates** use the **git committer timestamp** (Pacific) of the commit that last materially updated each file. **Historical event dates** (interviews, label lock, evaluations) are cited only from underlying evidence. **Commit `1937c8e`:** author and committer timestamps both show **2026-12-14** while the commit is a **descendant** of commits with later committer dates on the same branch (e.g. `2026-12-17`–`2026-12-21`). **Why the metadata looks out of order is not confirmed** in available evidence; do not infer rebase/cherry-pick without stronger proof.

## Methodology

1. Read implementation (`grading.mjs`, `public/app.js`, `public/diagram.js`, guest/account APIs).
2. Cross-link existing evidence reports under `docs/evidence/` and `docs/validation/`.
3. Record **git HEAD per artifact** when reports cite different commits (classifier, physics, privacy audits ran at earlier SHAs).
4. Run `npm test` at audit HEAD → **170 passed, 0 failed**.
5. Treat **untracked** `docs/psic_submission/` as draft competition copy — not committed evidence unless separately verified.

**Integrity rules:** No invented tests, interviews, or metrics. Synthetic benchmarks ≠ student performance. Wave-1 re-score after regression authoring ≠ untouched independence.

---

## Evidence inventory (by category)

| ID | Type | Source | Commit / date | Establishes | Does **not** establish |
|----|------|--------|---------------|-------------|------------------------|
| E-SRC-01 | SRC | `grading.mjs` — `classifyLocally`, `allowedClassifications` | `1937c8e` | Deterministic regex/keyword labels; `unclear` on conflict | ML training; semantic “understanding” |
| E-SRC-02 | SRC | `public/diagram.js` — `calculateCurrent` | HEAD | \(I = V/(R_1+R_2)\); open switch → 0 A | Real-world wire/battery models |
| E-SRC-03 | SRC | `public/app.js` — guest submit, feedback branches | HEAD | POST diagnose; classification drives feedback & stage | Learning outcomes |
| E-SRC-04 | SRC | `lib/diagnose.mjs` — `buildDiagnosePayload` | HEAD | Local default; Fireworks only if gated + `useAi` | Provider retention |
| E-SRC-05 | SRC | `lib/guest-handlers.mjs` | HEAD | Guest APIs; no account DB import | Platform logs |
| E-TEST-01 | TEST | `npm test` (full suite) | 2026-12-21 @ `1937c8e` | **170** automated tests pass | Production env; Playwright E2E separate |
| E-TEST-02 | TEST | `tests/circuit-physics.test.mjs` | Added @ `0fbf9a7` per [physics_accuracy_review.md](validation/physics_accuracy_review.md) | Ohm’s law, swap invariance, equal loop current | SVG pixel parity |
| E-TEST-03 | TEST | `tests/grading.test.mjs` | HEAD | 44 dev + 16 diagnostic + 30 reviewed-regression cases | New unseen wording |
| E-TEST-04 | TEST | `tests/classifier-independent-eval.test.mjs` | HEAD | Wave-2 no string overlap; wave-1 audit snapshot 27/30 | Independent generalization |
| E-BENCH-01 | BENCH | `scripts/grading-benchmark-cases.mjs` | HEAD | **44** synthetic dev cases | Student accuracy |
| E-BENCH-02 | BENCH | `scripts/grading-holdout-cases.mjs` | HEAD | **16** synthetic diagnostic cases | Untouched holdout after pattern fixes |
| E-BENCH-03 | BENCH | [accuracy_benchmark.md](accuracy_benchmark.md) | Baseline `01bd627` | 44/44 and 16/16 after iteration; FP on expected-`unclear` = 0 | Generalization |
| E-BENCH-04 | BENCH | `docs/validation/independent_evaluation/` (Wave 1, N001–N030) | Labels locked 2026-12-20 | **First pass:** 10/30 @ `01bd627`/`57606f8`; 100% abstention | Post-tuning “90%” as independent |
| E-BENCH-05 | BENCH | [classifier_evaluation.md](validation/classifier_evaluation.md); `results/classifier_eval_wave1_2026-12-22.json` | Re-score @ `1937c8e` (also recorded @ `21c90f8`–`d8fc928` in earlier audits) | **27/30** frozen labels; 0 FP on expected-`unclear` | Untouched independence |
| E-BENCH-06 | BENCH | `docs/evidence/validation/independent_eval_wave2_candidates.csv` | 2026-12-21 | **35** candidate texts (I2-001–I2-035) | Standalone accuracy without locked labels file |
| E-BENCH-07 | BENCH | `docs/evidence/validation/results/classifier_eval_wave2_2026-12-22_reviewer_labels_locked.json` | Locked labels **2026-12-22** | **V1** classifier **18/35** (51.4%); macro F1 **25.1%**; abstention **94.3%** | V2 score; blind eval; student data |
| E-BENCH-08 | BENCH | `docs/evidence/validation/results/classifier_eval_wave3_2026-12-22.json` | V2 @ `91e9d5c`; labels locked before run | **19/45** (42.2%); always-`unclear` baseline **40%**; abstention **97.8%**; 1 definite pred correct | Classroom validation; multi-rater |
| E-BENCH-09 | BENCH | V2 controlled paraphrase fixture (16 cases); see Wave 3 Phase 3 diagnostic | @ `91e9d5c` lineage | **16/16** development fixture | Independent / generalization claim |
| E-BENCH-10 | DOC | `docs/evidence/validation/wave3/PHASE2_V2_EVALUATION_REPORT_2026-12-22.md` | 2026-12-22 | Wave 3 methodology + limitations | — |
| E-BENCH-11 | DOC | `docs/psic_submission/Pip_Technical_Evidence_Summary_2026-12-22.md` | 2026-12-22 | Judge-facing synthesis of Waves 1–3 | Replace primary JSON metrics |
| E-PROD-01 | PROD | `GET https://pipscioly.vercel.app/api/guest/config` | 2026-12-21 | `aiAvailable: false`; guest voice flags false | Deploy SHA; write-up: [production_spotcheck_2026-12-21.md](validation/production_spotcheck_2026-12-21.md) (published `007115b`) |
| E-PROD-02 | PROD | `POST …/api/guest/diagnose` + live guest UI | 2026-12-21 | `source: "local"`; **0.20 A** meters after uses-current explanation | All future deploys; spotcheck not full QA |
| E-PROD-03 | PROD | `GET …/api/account` | 2026-12-21 | Combined host: accounts API present; `registrationOpen: false` | Guest-only deployment model |
| E-DOC-01 | DOC | [privacy_safety_audit.md](validation/privacy_safety_audit.md) | HEAD `d8fc928` at audit | Guest data path summary | COPPA/FERPA |
| E-DOC-02 | DOC | [guest_data_flow.md](validation/guest_data_flow.md) | 2026-12-21 | Step-by-step guest lifecycle | Legal compliance |
| E-DOC-03 | DOC | [privacy_claims_matrix.md](validation/privacy_claims_matrix.md) | 2026-12-21 | Claim-level privacy statuses | Infrastructure logging |
| E-DOC-04 | DOC | [research_to_features.md](research_to_features.md) | HEAD | Engineering traceability; disclaims learning gains | Interview publication |
| E-LIT-01 | LIT | README / `package.json` → OpenStax Physics Ch. 19.2 | — | Series circuit **reference** for meter math | Pip efficacy |
| E-LIT-02 | LIT | SOINC 2027 Division B events URL in `tests/catalog-lessons.test.mjs` | HEAD | Catalog aligned to **23** official events | 25 separate event slots |
| E-INT-01 | INT | [COACH_INTERVIEW_FINDINGS.md](../research/COACH_INTERVIEW_FINDINGS.md) + [COACH_INTERVIEW_METHODOLOGY.md](../research/COACH_INTERVIEW_METHODOLOGY.md) | HEAD | **One coach** summary (**2026-12-07** metadata retrospectively confirmed); design themes only | Wispr transcript/audio; verbatim coach quotes; representative sampling |
| E-INT-04 | INT | [STUDENT_INTERVIEW_FINDINGS.md](../research/STUDENT_INTERVIEW_FINDINGS.md) + [STUDENT_INTERVIEW_METHODOLOGY.md](../research/STUDENT_INTERVIEW_METHODOLOGY.md) + [STUDENT_INTERVIEW_PROTOCOL.md](../research/STUDENT_INTERVIEW_PROTOCOL.md) | Public synthesis **2026-12-23** | **Seven** post-use Circuit Lab interviews (**S01–S07** only); findings A–F; paraphrase; AI-edited source—not quoted verbatim; sessions **after** guest lab **`edf3281` (2026-12-20)** | Dec 14 student; full responses; learning gains; classifier validation; **per-session and completion dates** for S01–S07; proof interviews **caused** specific commits |
| E-INT-02 | INT | `interview_inventory.md` (**gitignored**) | Team-held | Inventory + permission notes (**not** in public clone) | Public GitHub clone |
| E-INT-03 | DOC | [Pip_PSIC_11page_Assembly.md](../psic_submission/Pip_PSIC_11page_Assembly.md) ref [3] (+ quotation permission scope in assembly) | Assembly file Git commit **`358320f`** (committer **2026-12-22 23:08:53 PT**); E-INT-03 row linked to assembly [3] in **`5f28f30`** (committer **2026-12-17 17:35:00 PT**) | **One** student post-use **2026-12-14** (interview date in assembly [3]; **not** the `4293b82` coach-doc commit). Paraphrased themes in assembly; **not** S01–S07. Verbatim quotation scope per assembly / researcher confirmation | Do not attribute A–F to Dec 14; do not merge with coach commit **`4293b82`**; do not expand quotations without permission |
| E-TEST-01a | TEST | [testing_summary.md](testing_summary.md) | Published `007115b`; clarified `75fa8e1` (Batch A.1); tip `1e7a035`; verified @ `1937c8e` | **170/170** `npm test` | Playwright E2E separate |

**Qualitative interview count (public record):** **1 coach** (E-INT-01) + **8 students** = **E-INT-04** (7, S01–S07 Circuit Lab) + **E-INT-03** / assembly [3] (1, December 14, 2026, **not** S01–S07). Claims **F1, F3, F4** and findings A–F map to **E-INT-04 only** unless a row explicitly cites E-INT-03 or E-INT-01.

**Coach vs December 14 student (Git):** **`4293b82`** (“Add coach interview research documentation”) added **E-INT-01** coach Markdown only (author/committer **2026-12-14 17:45 PT**). It does **not** document the December 14 student. The identifier **E-INT-03** first appears in **`25d5361`** (2026-12-19); assembly **[3]** linkage for that student is in **`5f28f30`**; assembly source file in **`358320f`**.

**S01–S07 timing:** Interviews required post-use guest Series Circuit Lab (usable **2026-12-20**, `edf3281`). Individual session dates and the date all seven were complete are **unknown** in public evidence. A–F documentation was prepared **2026-12-23**. Theme-to-feature links in [research_to_features.md](research_to_features.md) are **interpretive** and do **not** claim interview causation for **`edf3281`**, **`5633802`**, or **`00ce01b`** unless separately documented.

---

## Commit reference map (avoid mixing audits)

| Work | HEAD / commit cited in report |
|------|-------------------------------|
| Public evidence docs on `origin/main` (current tip) | `1e7a035` |
| Batch A evidence bundle first published | `007115b` |
| Batch A.1 documentation clarification | `75fa8e1` |
| Test/benchmark reproducibility (cited SHAs) | `1937c8e` |
| Physics validation report | `0fbf9a72adec13b9a88ffc46cce92bc471d2428d` |
| Classifier evaluation evidence (Wave 1 re-score) | `1937c8e` @ `classifier_eval_wave1_2026-12-22.json`; earlier audit SHAs `21c90f8` / `d8fc928` |
| Frozen **Classifier V2** eval (Wave 3) | `91e9d5c3eeb01b646bd86a739854d1e79a505730` @ `classifier_eval_wave3_2026-12-22.json`; `grading.mjs` SHA-256 `6ebd239cc53b7d2fbab128817296b6214538b0a1a32e60548435201481875c2b` |
| Application / test reproducibility (submission) | `1937c8e` — **not** interchangeable with Wave 3 classifier SHA |
| Privacy audit | `d8fc928613f9a7ee1e364284e8d16f48671aa4e3` |
| Classifier baseline / first independent pass | `01bd627`, `57606f8` |
| `testing_summary.md` test count | **170** on `origin/main` (since `007115b`; Batch A.1 `75fa8e1`; tip `1e7a035`; repro @ `1937c8e`) |

Re-run benchmarks at the cited reproducibility SHA before citing exact metrics in submission prose.

---

## Claims verification matrix

### A. Problem and objective

| ID | Proposed claim | Evidence | Type | Status | Limitations | Recommended wording |
|----|----------------|----------|------|--------|-------------|---------------------|
| A1 | Students may answer correctly or move on without fixing misconceptions | E-INT-01; E-INT-03; E-INT-04 | INT | **Supported with qualification** | Coach n=1; S01–S07 n=7 (E-INT-04); Dec 14 themes separate (E-INT-03); not pooled; not measured rate | “Qualitative input suggested some learners skip revisiting reasoning (coach; Dec 14 themes; some S01–S07 reports—not one sample).” |
| A2 | Pip elicits free-text explanations before revealing meters (predict stage) | E-SRC-03 `stage === 'predict'`; guest flow | SRC | **Supported** | Series guest path only | “In the Series Circuits guest demo, students predict before compare-stage meters appear.” |
| A3 | Pip targets conceptual patterns, not only MC correctness | E-SRC-01, E-SRC-03 | SRC | **Supported with qualification** | Circuit Lab explanation labels only | “Pip classifies explanation **patterns** for the Circuit Lab local ruleset—not all 23 catalog lessons.” |

### B. Research foundation

| ID | Proposed claim | Evidence | Type | Status | Limitations | Recommended wording |
|----|----------------|----------|------|--------|-------------|---------------------|
| B1 | Self-explanation can support learning | General LIT (cite in written submission only if author adds peer-reviewed sources) | LIT | **Partially supported** | Not pip-specific; add citations you hold | “Research on self-explanation motivates eliciting reasoning; Pip has **not** measured learning gains.” |
| B2 | Current “consumption” is a known series-circuit misconception | E-SRC-01 `USES_CURRENT_PATTERNS`; E-BENCH-01 cases | SRC+BENCH | **Supported** | Synthetic examples | “Pip’s classifier explicitly targets common ‘current is used up’ wording seen in physics education.” |
| B3 | Published research proves Pip works | — | — | **Unsupported** | — | Do not claim. |

### C. Solution and originality

| ID | Proposed claim | Evidence | Type | Status | Limitations | Recommended wording |
|----|----------------|----------|------|--------|-------------|---------------------|
| C1 | Pip classifies recognizable explanation patterns | E-SRC-01; E-BENCH-01–03 | SRC+BENCH | **Supported** | Synthetic coverage only | “On **developer-written** synthetic suites, local rules achieve documented regression scores.” |
| C2 | Different explanations → different feedback | E-SRC-03 (`uses-current` vs `near-battery` vs `same-path` branches); demo strings in README walkthrough | SRC+DOC | **Supported** | Demo path | Show live: ‘uses up current’ vs ‘closer to battery’ vs ‘same at both’.” |
| C3 | Classification tied to interactive circuit | E-SRC-03 compare stage + `renderDiagram` | SRC | **Supported** | Guest Series | “Feedback advances to meter compare and resistor controls in the Series lab.” |
| C4 | Guest diagnosis uses rule-based classifier by default | E-SRC-04; E-PROD-01–02 | SRC+PROD | **Supported** | Operator can enable AI | “Public guest config shows local classification with external AI off (audited 2026-12-21).” |
| C5 | Pip is entirely AI-powered | E-SRC-01, E-SRC-04 | SRC | **Contradicted** | Optional Fireworks | “Guest demo path is **deterministic rules**; optional cloud AI is separately gated.” |

### D. Technical and physics accuracy

| ID | Proposed claim | Evidence | Type | Status | Limitations | Recommended wording |
|----|----------------|----------|------|--------|-------------|---------------------|
| D1 | Ohm’s law for ideal series loop | E-SRC-02; E-TEST-02 | SRC+TEST | **Supported** | Ideal DC model | “Ideal series: I = V/(R₁+R₂).” |
| D2 | Equal current at both meters | E-SRC-02 single `current` for A & B | SRC+TEST | **Supported** | Ideal model | “Both meters display the same computed loop current.” |
| D3 | Swap resistors → same total current | E-SRC-02 commutative sum; E-TEST-02 | SRC+TEST | **Supported** | — | As implemented in `calculateCurrent`. |
| D4 | 0.20 A and 0.15 A demo values correct | E-TEST-02; `tests/guest-circuit.test.mjs` | TEST | **Supported** | 6 V, 10+20 / 10+30 Ω | “Default 6 V, 10 Ω + 20 Ω → 0.20 A; 30 Ω second → 0.15 A.” |
| D5 | Meters computed in browser without server round-trip | E-SRC-02; E-DOC-02 | SRC | **Supported** | After initial classify | “Ampere labels update client-side via `calculateCurrent`.” |

### E. Classifier performance

| ID | Proposed claim | Evidence | Type | Status | Limitations | Recommended wording |
|----|----------------|----------|------|--------|-------------|---------------------|
| E1 | 44-case development benchmark | E-BENCH-01 | BENCH | **Supported** | Synthetic | State suite size + regression role. |
| E2 | 16-case diagnostic suite | E-BENCH-02 | BENCH | **Supported** | Used for fixes | “Diagnostic suite—not untouched after pattern iteration.” |
| E3 | Wave 1: 30 **developer-authored synthetic** cases, human reviewer labels | E-BENCH-04 | BENCH | **Supported** | Same coach as interview (2026-12-07); not student work | Label lock **2026-12-20** before first score. |
| E4 | Wave 1 **first** independent pass: 10/30 | E-BENCH-04 `evaluation_results.md` | BENCH | **Supported** | 100% abstention | “Initial independent scoring before iteration-2 patterns.” |
| E5 | Wave 1 **re-score** 27/30 @ reproducibility commit `1937c8e` | E-BENCH-05; JSON @ `1937c8e` (`classifier_eval_wave1_2026-12-22.json`) | BENCH | **Supported with qualification** | **Not** untouched independent | “Frozen reviewer labels re-scored after regression cases incorporated wave-1 miss **wording**.” |
| E6 | “90% accurate with students” | — | — | **Unsupported** | Synthetic only | Use “27/30 on synthetic reviewer-labeled set.” |
| E7 | Wave 2: **35** locked, **V1** scored **18/35** | E-BENCH-07 | BENCH | **Supported with qualification** | Prior exploratory exposure; **not** V2 | “Wave 2 **V1** frozen eval: **18/35**; **94.3%** abstention; not blind.” |
| E8 | Pip abstains on unclear explanations | E-SRC-01; E-BENCH-03 FP=0 on expected-`unclear`; Wave 3 abstention | SRC+BENCH | **Supported** | Wave 3 **97.8%** abstention limits coverage | “Abstains when patterns conflict or are insufficient—can under-detect definite labels.” |
| E9 | Wave 3 **V2** independent-style eval **19/45** | E-BENCH-08, E-BENCH-10 | BENCH+DOC | **Supported with qualification** | Synthetic; **1** reviewer; template resemblance; not students | “**19/45** on frozen **V2**; **40%** always-abstain baseline; **not** real-world validation.” |
| E10 | V2 **16/16** paraphrase fixture | E-BENCH-09 | BENCH | **Supported** | Development fixture only | “Regression on authored strings—not Wave 3 generalization.” |
| E11 | Classifier solves misconception coverage | E-BENCH-08 | BENCH | **Contradicted** as broad claim | 1 non-`unclear` prediction on Wave 3 | “Results show **limited coverage**; next work targets recall.” |

### F. Student and educator feedback

| ID | Proposed claim | Evidence | Type | Status | Limitations | Recommended wording |
|----|----------------|----------|------|--------|-------------|---------------------|
| F1 | Student said feedback matched their reasoning | E-INT-04 | INT | **Supported with qualification** | n=7 paraphrase; mixed reports; not learning outcomes | “Some post-use student reports described helpful or targeted feedback; others wanted more specificity (see student findings).” |
| F2 | Coach wants misconception-aware tools | E-INT-01 | INT | **Supported with qualification** | n=1; public findings are paraphrase, not verified quotations | “One coach interview summary informed design requirements (see coach findings doc).” |
| F3 | Students want visuals / vocabulary / difficulty layers | E-INT-04 | INT | **Supported with qualification** | Self-report; Circuit Lab only | “Student interviews (n=7) reported visuals, vocabulary, and challenge needs varying by experience.” |
| F4 | Students value circuit manipulation | E-INT-04 | INT | **Supported with qualification** | Self-report; not log data | “Several students (n=7 cohort) described resistor/switch experimentation as useful.” |
| F3 | Representative sample or learning gain | — | — | **Unsupported** | — | Do not claim. |

### G. Privacy and safety

| ID | Proposed claim | Evidence | Type | Status | Limitations | Recommended wording |
|----|----------------|----------|------|--------|-------------|---------------------|
| G1 | Guest without account | E-SRC-03, E-SRC-05; E-DOC-03 | SRC+DOC | **Supported** | — | As stated in guest notice. |
| G2 | Explanations sent to server | E-SRC-03 POST; E-DOC-02 | SRC | **Supported** | HTTPS to deployment | Disclose in video briefly. |
| G3 | Not saved to student DB | E-SRC-05; `account.js` saveProgress guard; E-DOC-03 | SRC | **Supported** | App DB only | “Not stored in Pip’s account database.” |
| G4 | Local classify when AI off | E-PROD-01–02; E-SRC-04 | PROD+SRC | **Supported** | Spot-check date | “Observed `source: local` on pipscioly.vercel.app (2026-12-21).” |
| G5 | Guest voice unavailable (audited prod) | E-PROD-01; CSS `guest-text-only` | PROD+SRC | **Supported** | — | Text-only guest demo. |
| G6 | All data on device | E-DOC-03 | DOC | **Contradicted** | — | Do not use. |
| G7 | COPPA/FERPA compliant | E-DOC-01 disclaimers | DOC | **Contradicted** as claim | Explicit disclaimers | “Not claimed; schools need own policies.” |
| G8 | Supportive / clarifying feedback | E-SRC-03 unclear branch | SRC | **Supported** | Subjective tone | Show `unclear` follow-up prompts. |

### H. Feasibility and future work

| ID | Proposed claim | Evidence | Type | Status | Limitations | Recommended wording |
|----|----------------|----------|------|--------|-------------|---------------------|
| H1 | Public guest demo works | E-PROD-01–02; deployment URL in README | PROD | **Supported** | Series only | “Live Series Circuits guest loop at pipscioly.vercel.app.” |
| H2 | 23 event-aligned catalog lessons | E-TEST catalog test; `olympiad.js` count | TEST | **Supported** | Do not claim **25** separate event slots | “**23** event lessons + **2** full-server interactives (Series/Switches), per `README.md`.” |
| H3 | Guest interactive on all 23 lessons | E-TEST `GUEST_INTERACTIVE = ['series']` | TEST | **Contradicted** | — | “Guest **interactive** = Series Circuits only.” |
| H4 | Full interactive Circuit Lab (switch lesson) | E-TEST `INTERACTIVE_IDS = series, switches` | TEST | **Supported with qualification** | Signed-in / local server | Not on standard guest-only API deployment. |
| H5 | Learning gains established | — | — | **Future goal** | — | “Further study needed.” |

---

## Video-specific claims (≤4 minutes, evidence-backed)

Priority order for **show, don’t tell**:

| Priority | Narration (concise) | On screen | Evidence | Live demo? | Qualification |
|----------|---------------------|-----------|----------|------------|---------------|
| 1 | “Practice keys fix facts, not always the reasoning behind a wrong idea.” | Split: key vs explanation box | A1 draft INT; problem framing in PSIC drafts | Optional text slide | Not measured prevalence |
| 2 | “Pip asks you to explain before the meters appear.” | Predict stage, no meters | A2 E-SRC-03 | **Yes** | Guest Series |
| 3 | “Same wrong letter, different explanations get different responses.” | Two submissions: uses-current vs near-battery | C2 E-SRC-03; E-PROD-02 | **Yes** | Local `source` on prod |
| 4 | “Both ammeters match—one loop, one current.” | 0.20 A; optional **30 Ω → 0.15 A** | D1–D4 E-TEST-02; E-PROD-02 | **Yes** | Ideal physics; not position-swap after uses-current unless near-battery take |
| 5 | “Rules in code, not a black-box chatbot for the guest demo.” | `grading.mjs` snippet or architecture fig | C4–C5 E-SRC-01 | Slide or brief IDE | AI optional |
| 6 | “Tested with automated suites; limits on real classrooms.” | Text: 44/44, 16/16 regression; 10/30 first independent | E-BENCH-03–04 | Slide | Not 90% independent |
| 7 | “Guest: no account; text sent for check, not saved to gradebook DB.” | Guest notice + network tab POST | G1–G3 E-DOC-02 | **Yes** | Server processes text |
| 8 | “Next: labeled student work & learning measures.” | Closing text | H5 | Slide | Future goal |

Do **not** pack COPPA, full classifier math, or 23-lesson tour into 4 minutes.

---

## Written-submission claims (detail belongs in PDF, not video)

Use these sections in the long-form write-up with links to evidence files:

1. **Research citations (LIT)** — Add peer-reviewed sources you cite for self-explanation and conceptual change; state they motivate design only (rule B3).
2. **Architecture** — Guest: `app.js` → `/api/guest/diagnose` → `buildDiagnosePayload` → `classifyLocally` ([guest_data_flow.md](validation/guest_data_flow.md)). Signed-in: Turso/SQLite ([privacy_safety_audit.md](validation/privacy_safety_audit.md) §B).
3. **Physics** — Full report: [physics_accuracy_review.md](validation/physics_accuracy_review.md) @ `0fbf9a7`; tests `tests/circuit-physics.test.mjs`.
4. **Classifier methodology** — [GRADING_BENCHMARK.md](../validation/GRADING_BENCHMARK.md), [classifier_evaluation_protocol.md](validation/classifier_evaluation_protocol.md), [classifier_evaluation.md](validation/classifier_evaluation.md); contamination note (wave-1 → `grading-reviewed-regression-cases.mjs`).
5. **Privacy** — [privacy_safety_audit.md](validation/privacy_safety_audit.md), [privacy_claims_matrix.md](validation/privacy_claims_matrix.md).
6. **Interviews** — **1 coach** (E-INT-01); **8 students** — **7** Circuit Lab S01–S07 ([STUDENT_INTERVIEW_*.md](../research/STUDENT_INTERVIEW_METHODOLOGY.md), E-INT-04; public synthesis **2026-12-23**; session dates **not** in repo) plus **1** December 14, 2026 (assembly [3], E-INT-03, **not** S01–S07). S01–S07 **after** guest lab **`edf3281` (2026-12-20)**. No full transcripts in public git; inventory **team-held** (`interview_inventory.md` gitignored).
7. **Classifier evaluations** — Wave 2 **V1** locked (`classifier_eval_wave2_*_locked.json`); Wave 3 **V2** frozen (`PHASE2_V2_EVALUATION_REPORT_2026-12-22.md`); distinguish `1937c8e` app commit vs `91e9d5c` eval commit.
8. **Future evaluation** — New locked holdout sets (not Wave 3 text); pre/post study; multi-rater labels where feasible.

---

## Unsupported or risky claims (do not use without new evidence)

| Claim | Why | Safer alternative |
|-------|-----|-------------------|
| “Pip improves student learning / retention” | No controlled outcome data | “Designed to elicit reasoning; learning not measured.” |
| “Pip understands student reasoning” | Pattern matching, not semantics | “Classifies text against authored misconception families.” |
| “90% accurate with students” | 27/30 = synthetic reviewer labels, post-exposure | “27/30 on frozen **synthetic** reviewer set after documented regression work.” |
| “Independently validated on unseen student responses” | Wave 1 re-score; Wave 2 exploratory exposure; Wave 3 synthetic single reviewer | “Wave 3 **V2**: **19/45** synthetic, not student papers; Wave 1 **10/30** first pass on locked labels.” |
| “Classifier accuracy ~90%” / pooled benchmark score | 27/30 re-score; Wave 3 **42.2%** | Report waves **separately**; cite abstention baseline **40%** for Wave 3. |
| “Wave 2 pending labeling” | Wave 2 complete **18/35** | “Wave 2 **V1** scored; Wave 3 is **V2** eval.” |
| “Entirely AI-powered” | Rules default | “Rule-based guest classifier; optional gated AI.” |
| “All data stays on device” | POST `/api/guest/diagnose` | “Explanations transmitted for classification; meters local.” |
| “No data transmitted” | Contradicted | Guest notice + privacy matrix |
| “COPPA / FERPA compliant” | Disclaimed in UI | “Not claimed.” |
| “Interactive practice on all 23 events on public guest site” | Only `series` guest interactive | “Browse 23; guest interact = Series.” |
| “155 / 157 automated tests” (without snapshot label) | Historical pass audits | “**170** tests via `npm test` at `1937c8e` (Playwright separate).” |
| “25 lessons” without qualification | **23** event lessons + **2** interactives in `README.md` / `olympiad.js` | “**23** event lessons + **2** interactives; not 25 event slots.” |

---

## Stale or conflicting documentation (flag before PSIC)

| Location | Issue | Authoritative source |
|----------|-------|---------------------|
| Historical pass_1 / pass_3 | **157** tests @ `0fbf9a7` | **Historical snapshot** — use **170** @ `1937c8e` for submission |
| `docs/safety/DEPLOYMENT_MISMATCH_INVESTIGATION.md` | Prod `a74170e` | **Historical** — current guest config: [production_spotcheck_2026-12-21.md](validation/production_spotcheck_2026-12-21.md) |
| `physics_accuracy_review.md` | 165 tests in report | Suite grew to **170** |
| `testing_summary.md` @ git `1937c8e` only (**historical**) | **155** tests | Superseded on `origin/main` since **`007115b`** (**170** tests; current tip **`1e7a035`**) |
| `README.md` @ git `1937c8e` only (**historical**) | “25 lessons” wording | Superseded on `origin/main` since **`007115b`** (23 + 2 interactives; current tip **`1e7a035`**) |
| `README.md` / `VERCEL_GUEST_DEPLOY.md` | Guest-only deployment vs prod `api/account` 200 | [privacy_safety_audit.md](validation/privacy_safety_audit.md) combined host |
| `index.html` privacy §A | “guest deployment does not use … database” | Guest **path** only on combined host |

---

## Evidence gaps and recommended next steps

1. **Complete wave-2 independent labeling** (`independent_eval_wave2_candidates.csv`) before any new “independent accuracy” claim.
2. **Pre/post or transfer study** for learning (even small n) with consent documentation in repo or private ethics packet.
3. **Publish or attach** de-identified interview inventory to tracked repo if PSIC cites quotes (E-INT-02).
4. **Re-run** `npm test`, benchmarks, and `run_classifier_independent_eval.mjs` at submission git SHA; update counts in PDF.
5. **Playwright** guest E2E on recorded video commit (`npm run test:circuit-lab-ui`) — MANUAL evidence for UI.
---

## Related evidence documents (do not duplicate full content)

- [validation/physics_accuracy_review.md](validation/physics_accuracy_review.md)
- [validation/classifier_evaluation.md](validation/classifier_evaluation.md)
- [validation/classifier_evaluation_protocol.md](validation/classifier_evaluation_protocol.md)
- [validation/privacy_safety_audit.md](validation/privacy_safety_audit.md)
- [validation/guest_data_flow.md](validation/guest_data_flow.md)
- [validation/privacy_claims_matrix.md](validation/privacy_claims_matrix.md)
- [accuracy_benchmark.md](accuracy_benchmark.md)
- [accuracy_progress.md](accuracy_progress.md)
- [testing_summary.md](testing_summary.md)
- [research_to_features.md](research_to_features.md)
- [safety_and_privacy_summary.md](safety_and_privacy_summary.md)
- [../validation/independent_evaluation/evaluation_results.md](../validation/independent_evaluation/evaluation_results.md)

---

## Verification performed for this document

- `npm test` @ `1937c8e`: **170 pass** (reproducibility reference; not a student-outcome claim).
- Public evidence: Batch A **`007115b`** on `origin/main` (includes [production_spotcheck_2026-12-21.md](validation/production_spotcheck_2026-12-21.md) and **170**-test [testing_summary.md](testing_summary.md)); Batch A.1 clarifications **`75fa8e1`**; current tip **`1e7a035`** (does not change cited test/benchmark numbers).
- Qualitative: **1 coach** + **8 students** public paraphrase summaries (7 = E-INT-04 S01–S07; 1 = Dec 14 assembly [3]); no full transcripts; `interview_inventory.md` remains gitignored.
- No secrets, raw interviews, or consent forms in public docs.
