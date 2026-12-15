# Literature review — research foundation for Pip

**Last updated (git committer date):** 2026-12-14 (Pacific), commit `1937c8e338ecad011c16cdd7098082c4a9d2b429`
**Repository:** `aksharabharath/scioly_app_psic` (Presidential SI Challenge, Standard Track)
**Audience:** Project research documentation (not a competition submission draft).

This review summarizes **published educational and assessment research** that relates to Pip’s design goals. It does **not** claim that these studies validate Pip, that Pip improves learning, or that Pip has been evaluated with a representative student sample.

**Verification note:** Bibliographic metadata for the five anchor papers was checked via publisher pages, Crossref, and/or the ACL Anthology (December 2026). Study findings below are reported **as stated in those sources**; interpretation of relevance to Pip is labeled separately.

---

## 1. Executive Summary

Pip is a Division B practice environment that asks learners to **explain their reasoning**, classifies **common explanation patterns** in an interactive **Series Circuits** lab, and responds with **targeted feedback** plus manipulable circuit readings. That design sits at the intersection of four research traditions:

1. **Self-explanation** — prompting learners to articulate reasoning can deepen understanding (Chi et al., 1994).
2. **Formative assessment** — frequent, instructionally embedded feedback about learning can support gains (Black & Wiliam, 1998).
3. **Conceptual change** — structured strategies that address science misconceptions can improve achievement across many primary studies (Pacaci et al., 2024), though effects vary by context.
4. **Automated analysis of student explanations** — modern benchmarks and AI frameworks show both promise and limits for misconception reasoning and written-response scoring (Zhang et al., 2026; Shin et al., 2026).

**What Pip has actually demonstrated** (in-repo evidence only) includes: deterministic physics for an ideal series model, rule-based classification on **synthetic** test suites, a **first-pass** independent synthetic evaluation of 10/30 before classifier iteration, and a **later 27/30 re-score** on the same frozen labels that is **not** an untouched independent generalization claim. **Learning gains, retention, transfer, and real-student classifier accuracy are not established.**

---

## 2. Annotated literature review

### 2.1 Chi, de Leeuw, Chiu, & LaVancher (1994) — self-explanation

**Citation:** Chi, M. T. H., de Leeuw, N., Chiu, M.-H., & LaVancher, C. (1994). Eliciting self-explanations improves understanding. *Cognitive Science*, *18*(3), 439–477. https://doi.org/10.1207/s15516709cog1803_3

**Verification status:** **Confirmed** (Crossref, Wiley abstract, open PDF mirrors).

**Purpose:** Test whether **prompting** self-explanation while reading expository text improves integration of declarative knowledge, extending earlier work on self-explanation with worked examples.

**Methodology:**
- **Prompted group:** 14 eighth-grade volunteers read a circulatory-system passage line-by-line and were asked to self-explain.
- **Control (unprompted):** 10 eighth-grade volunteers read the same passage **twice** without explanation prompts.
- Pre/post tests; protocol analysis for mental models.
- Small, volunteer sample from one school; not a large RCT.

**Main findings (as reported):**
- Both groups improved pretest to posttest.
- Prompted group showed **greater gain** (reported as **32%** vs. **22%** improvement in the paper’s aggregate comparison; ANOVA interaction *F*(1, 22) = 5.1, *p* < .05).
- Larger prompted gains on harder inference items (e.g., **22.6%** vs. **12.5%** on Categories 3–4, *t*(22) = 2.64, *p* < .01, per paper).
- High explainers were more likely to hold correct mental models than many unprompted/low explainer peers.

**Relevance to Pip:** Motivates **requiring free-text predictions/explanations** before full meter feedback in the Series lab (`predict` stage in `public/app.js`). Pip adopts the *prompt* to explain, not the specific circulatory passage or tutoring method.

**Limitations / does not establish:**
- Single domain (circulatory-system expository text), not circuits or digital tutors.
- Small volunteer sample from one school context.
- Included a **delayed posttest** (approximately one week later)—not same-session-only testing—but that delay does **not** establish generalization to circuit concepts, AI tutors, or Science Olympiad settings.
- Does **not** prove Pip’s explanations improve learning.

---

### 2.2 Black & Wiliam (1998) — formative assessment

**Citation:** Black, P., & Wiliam, D. (1998). Assessment and classroom learning. *Assessment in Education: Principles, Policy & Practice*, *5*(1), 7–74. https://doi.org/10.1080/0969595980050102

**Verification status:** **Confirmed** (Taylor & Francis landing page abstract, Crossref).

**Purpose:** Synthesize literature on **classroom formative assessment**—especially how assessment and feedback can support learning rather than only certify achievement.

**Methodology:** **Narrative review** of classroom studies and theoretical analysis of feedback (not a single new experiment with one fixed *n*).

**Main findings (as reported in abstract):**
- Reviews evidence that innovations strengthening **frequent feedback** about learning can yield **substantial learning gains**.
- Discusses student role in self-assessment, teacher strategies, and systemic approaches (e.g., mastery learning).
- Develops theoretical framing for improving formative practice.

**Relevance to Pip:** Supports embedding **ongoing explanation checks** and **stage-specific feedback** grounded in how the **public guest Series Circuits** lab actually works: learners submit **free-text explanations**, receive **explanation checks** and **targeted feedback**, manipulate the circuit, and read **meter/compare** evidence—not multiple-choice letter grading in that loop. On the guest path, stages are **`predict` → `compare` → optional `transfer` → recap** (`public/app.js`; guest scope in §4). **Signed-in** users can open the separate **`switches`** interactive lesson, which adds **`open` / `switch`** stages with different prompts; that flow is **not** part of the public guest Series demo. Circuit manipulation after feedback aligns with “use assessment information to adjust instruction/exploration,” at a prototype level.

**Limitations / does not establish:**
- Does not specify effect sizes in the abstract alone; primary studies inside the review vary by design.
- Does not address automated classifiers or online guest deployments.
- Does **not** validate Pip as a formative assessment instrument.

---

### 2.3 Pacaci, Ustun, & Ozdemir (2024) — conceptual change meta-analysis

**Citation:** Pacaci, C., Ustun, U., & Ozdemir, O. F. (2024). Effectiveness of conceptual change strategies in science education: A meta-analysis. *Journal of Research in Science Teaching*, *61*(6), 1263–1325. https://doi.org/10.1002/tea.21887

**Verification status:** **Confirmed** (Crossref abstract; JRST / ERIC records). Online-first date 2023-07-08; print issue August 2024.

**Purpose:** Integrate experimental/quasi-experimental studies of three conceptual-change strategy families—**cognitive conflict**, **cognitive bridging**, and **ontological category shift**—on science achievement.

**Methodology:** Random-effects meta-analysis of **218** primary studies (**18,051** students); robust Bayesian sensitivity analysis; meta-regression for moderators.

**Main findings (as reported in abstract):**
- Overall Hedges’ **g = 1.10** (95% CI [1.01, 1.19], *k* = 218, *p* < .001).
- Bayesian-adjusted **g ≈ 0.93** (95% CI [0.68, 1.07]).
- Similar large effects reported for cognitive conflict (**g = 1.10**), cognitive bridging (**g = 1.06**), and ontological shift (**g = 0.88**) subgroups.
- **Wide prediction interval** [0.19, 2.38] indicates high heterogeneity; moderators explain part but not all variance.

**Relevance to Pip:** Series-circuit instruction often targets misconceptions such as **“current is used up.”** Pip encodes families of consumption and proximity beliefs (`USES_CURRENT_PATTERNS`, `NEAR_BATTERY_PATTERNS` in `grading.mjs`) and responds with compare-stage measurements intended to create **cognitive conflict** with incorrect predictions. Pip does **not** implement full conceptual-change curricula from the meta-analysis.

**Limitations / does not establish:**
- Aggregates many interventions unlike Pip’s narrow rule-based tutor.
- **Abstract:** wide **prediction interval** and high heterogeneity (see Main findings).
- **Full paper:** authors discuss **publication bias**, **language/region scope** of included studies, and related inclusion limits in detail—not fully repeated in the abstract alone.
- Does **not** show that Pip’s feedback produces *g* = 1.10 or any specific effect size.

---

### 2.4 Zhang et al. (2026) — MisconceptionBench

**Citation:** Zhang, Y., Wang, Z., Zhang, C., Gao, Y., Ma, W., & Zhai, X. (2026). MisconceptionBench: Evaluating LLMs on science misconceptions and student response distributions. In *Proceedings of the 2026 Conference on Empirical Methods in Natural Language Processing* (pp. 16525–16539). Association for Computational Linguistics. https://aclanthology.org/2026.emnlp-main.712/. https://doi.org/10.18653/2026.emnlp-main.712

**Verification status:** **Confirmed** (ACL Anthology metadata and abstract).

**Purpose:** Benchmark whether **LLMs** can reason about **misconception-linked distractors** and empirical **student response distributions**, beyond item correctness.

**Methodology / data (as reported):**
- **761** K–12 science items; **1,474** expert-annotated distractors; response data from **>150,000** students.
- Eight LLMs on misconception matching, misconception generation, and response-distribution prediction.
- Comparisons to retrieval / similarity baselines.

**Main findings (as reported in abstract):**
- Text-similarity baselines competitive in **two- and three-candidate** matching; clearer LLM gains mainly with **four** candidates (e.g., GPT-4o and Llama-3.3-70B vs. TF-IDF/MiniLM).
- Misconception generation Hit@1 roughly **38.5–39.6%** for strong models; retrieval baselines recover many targets without an LLM.
- Response-distribution prediction remains difficult (**no model exceeds F1 = 0.21** for grade-band differences, per abstract).

**Relevance to Pip:** Pip’s **guest** path defaults to **non-LLM** `classifyLocally` (`lib/diagnose.mjs`; production `aiAvailable: false` per privacy audit). MisconceptionBench underscores that **misconception reasoning needs dedicated evaluation**, and that LLM gains are **task- and setting-dependent**—supporting Pip’s conservative, testable rule engine for a public demo, without claiming superiority to LLMs on that benchmark.

**Limitations / does not establish:**
- Benchmark tasks ≠ short free-text explanations in Pip’s Circuit Lab.
- Does not evaluate Pip.
- Does not support “use an LLM for everything” in K–12 science tutoring.

---

### 2.5 Shin et al. (2026) — AI-enhanced written response assessment

**Citation:** Shin, N., Qian, X., Miller, C. S., Li, H., Chu, Y., Krajcik, J., Tang, J., & Xing, Y. (2026). An artificial intelligence-enhanced assessment framework for analyzing middle school science students’ written responses. *Journal of Educational Measurement*, *63*(2), e70044. https://doi.org/10.1111/jedm.70044

**Verification status:** **Confirmed** (Crossref, Wiley abstract/open access landing page).

**Purpose:** Develop and test a **multi-agent LLM framework** to score middle-school science constructed responses, surface **scoring rationales**, flag **uncertainty**, and support human review.

**Methodology (as reported):**
- NGSS-aligned **chemistry** tasks from the Next Generation Science Assessment portal.
- **834** cleaned English responses (grades 6–8) after ~1,200 collected; dichotomous analytic rubrics (DCI, SEP, CCC).
- Phased rubric refinement with human–AI collaboration.

**Main findings (as reported in abstract and body excerpts):**
- Multi-agent system with revised rubrics: **94%** scoring accuracy vs. **78%** for single-agent with original rubric (**16** percentage-point improvement, **abstract**). Phase- and rubric-dimension-level accuracies in the **full article** differ from that headline summary.
- **Uncertainty** signals align with human rater uncertainty; low-confidence cases often incorrect.
- Authors advocate **human-in-the-loop** for flagged cases.

**Relevance to Pip:** Parallel design theme: **automate where confident; defer when unclear.** Pip’s `unclear` classification and conflict rules in `grading.mjs` implement a **deterministic** abstention policy. In **Pip’s own synthetic evaluation suites** (not Shin et al.’s study or human–AI agreement metrics), the development benchmarks report **zero false positives** on expected-`unclear` cases (`docs/evidence/accuracy_benchmark.md`). Optional Fireworks classification in `buildDiagnosePayload` is **gated** (`PIP_EXTERNAL_AI=enabled`).

**Limitations / does not establish:**
- Different domain (NGSS chemistry rubrics vs. circuit explanation patterns).
- Uses LLMs at scale; Pip’s audited guest deployment does not.
- Does **not** validate Pip’s rubric, rules, or accuracy on real student writing.

---

## 3. Cross-study synthesis

### Self-explanation and visible thinking

Chi et al. (1994) show that **eliciting** explanations can improve learning from text in a controlled setting. Black & Wiliam (1998) place similar ideas inside **classroom feedback loops** involving teachers and students. Together they support Pip’s **explain-first** flow, but neither study examines circuit simulations or automated pattern labels.

### Formative assessment and targeted feedback

Black & Wiliam’s review argues formative processes should inform next instructional steps. Pacaci et al. (2024) show that **misconception-oriented strategies** can produce large average effects in meta-analysis, but with **high heterogeneity**. Pip combines **formative-style** stages with **misconception-specific** feedback strings; extrapolating meta-analytic *g* to Pip would be inappropriate.

### Conceptual change and science misconceptions

Pacaci et al. aggregate **interventions**; Zhang et al. (2026) evaluate **models** on misconception-linked items at scale. Pip occupies a middle ground: **hand-authored patterns** for a **small** set of circuit beliefs, validated only on **synthetic** and one **reviewer-labeled** text set—not 761 items or 150k students.

### Evaluating automated misconception identification

MisconceptionBench shows LLMs and baselines struggle on **distribution prediction** and only partly excel on **matching** tasks. Pip avoids claiming LLM-grade misconception reasoning on the guest path; instead it documents **regex/keyword** coverage, abstention, and regression tests.

### Uncertainty, rubrics, and human oversight

Shin et al. (2026) foreground **uncertainty detection** and teacher review. Pip’s `unclear` label and guest copy (“AI can be wrong”) align philosophically, but Pip does **not** implement multi-agent LLM scoring or NGSS rubrics. Human oversight in Pip is presently **engineering review** and **independent labeling protocols**, not classroom co-scoring.

**Complementarity:** Chi + Black & Wiliam motivate **why** to ask for explanations and feedback; Pacaci motivates **addressing misconceptions**; Zhang + Shin characterize **how hard** automated analysis is and why **abstention and human review** matter. **None** substitute for product-specific validation.

---

## 4. Connection to Pip’s implementation

*Based on repository inspection (`grading.mjs`, `public/app.js`, `public/diagram.js`, `lib/diagnose.mjs`) and evidence docs.*

| Research theme | Pip feature | Source |
|----------------|-------------|--------|
| Elicit self-explanation | `predict` stage before `showMeters`; free-text `#answer` | `public/app.js` |
| Formative loop (guest Series) | `predict` → `compare` → optional `transfer` → recap; **no** `open` / `switch` (those belong to the signed-in **`switches`** lesson only) | `public/app.js`, `tests/catalog-lessons.test.mjs` |
| Formative loop (`switches` lesson, signed-in) | `open` → `switch` (toggle break in loop) with open-switch explanation checks; not exposed on the public guest Series demo | `public/app.js`, `tests/catalog-lessons.test.mjs` |
| Misconception families | `uses-current`, `near-battery`, `same-path`, `open-no-current` | `grading.mjs` |
| Cognitive conflict / measure | Meters appear in `compare`; resistor swap/changes | `renderDiagram`, `calculateCurrent` |
| Targeted feedback | Branching `say(...)` on `classification` | `public/app.js` submit handler |
| Uncertainty / human oversight | `unclear`; conflicting cues → `unclear`; optional gated AI | `grading.mjs`, `lib/diagnose.mjs` |
| Physics grounding | Client-side `I = V/(R₁+R₂)` | `public/diagram.js` |

**Guest scope:** Public interactive demo is **Series Circuits only** (`tests/catalog-lessons.test.mjs`: `GUEST_INTERACTIVE = ['series']`). Typical guest flow: **`predict` → `compare` → optional `transfer` → recap**—it does **not** load the **`switches`** lesson or its **`open` / `switch`** stages. Signed-in users may open **`switches`** separately (`INTERACTIVE_IDS` includes `switches` but that id is not in `GUEST_INTERACTIVE`). Catalog lists **23** event-aligned lessons (`olympiad.js`).

**Not implemented:** Full conceptual-change curricula, NGSS multi-dimensional rubrics, LLM multi-agent scoring on the audited guest path, or universal lesson-level explanation classification.

---

## 5. What Pip has demonstrated

Evidence types are **separated intentionally**. See `docs/evidence/claims_and_evidence.md` for the full matrix.

### Implementation behavior (SRC)

- Rule-based `classifyLocally` with stage-specific allowed labels.
- Guest explanations POST to `/api/guest/diagnose`; not written to account DB (`lib/guest-handlers.mjs`, `public/account.js`).
- Ideal series current computed in browser (`calculateCurrent`).

### Automated tests (TEST)

- **`npm test`:** **170** passing cases as of this document’s drafting date (**time-specific**; the count changes as tests are added). **Re-run** `npm test` at the **final submission commit SHA** before citing a number in PSIC materials.
- **`tests/circuit-physics.test.mjs`:** Ohm’s law, equal loop current, swap invariance (see `docs/evidence/validation/physics_accuracy_review.md` @ submission commit `1937c8e`).

### Developer synthetic benchmarks (BENCH)

- **44/44** development suite; **16/16** diagnostic suite after iteration (`docs/evidence/accuracy_benchmark.md`).
- **0** false positives on expected-`unclear` in those suites (same source).
- **30** reviewed-regression cases derived from wave-1 miss **wording** (`scripts/grading-reviewed-regression-cases.mjs`).

### Independently labeled synthetic evaluation (BENCH — limited independence)

- **Wave 1 (N001–N030):** Reviewer labels locked **2026-12-20**.
  - **First untouched scoring:** **10/30**, **100%** abstention (`docs/validation/independent_evaluation/evaluation_results.md`, grader commits `01bd627` / `57606f8`).
  - **Later re-score:** **27/30** at HEADs documented in `docs/evidence/validation/classifier_evaluation.md` and results JSON — **after** regression cases incorporated wave-1 phrases. **Not** an untouched independent generalization result.
  - Remaining abstentions vs reviewer: **N002, N005, N027**.
- **Wave 2 (I2-001–I2-035):** **35** synthetic cases; locked labels; **V1** classifier **18/35** ([`classifier_eval_wave2_2026-12-22_reviewer_labels_locked.json`](../evidence/validation/results/classifier_eval_wave2_2026-12-22_reviewer_labels_locked.json)).
- **Wave 3 (W3-P/T/O):** **45** synthetic cases; **frozen V2** classifier **19/45** — [`classifier_evaluation.md`](../evidence/validation/classifier_evaluation.md).

### Production observations (PROD)

- `aiAvailable: false` and `source: "local"` guest diagnose (2026-12-21 audits in `docs/evidence/validation/privacy_safety_audit.md`).

### Not demonstrated

- Learning gains, retention, or transfer.
- Classifier accuracy on **authentic** unseen student writing at scale.
- That Pip “understands” reasoning (patterns only).
- Interactive guest practice across all **23** lessons.

---

## 6. Research gaps and next steps

| Goal | Evidence needed |
|------|-----------------|
| Classifier on **new** student responses | Complete **wave-2** labeling; collect consented classroom explanations; report precision/recall by category |
| Feedback **usefulness** | Think-alouds, surveys, or interviews with clear consent; blind review of feedback quality |
| **Conceptual understanding** gains | Pre/post concept inventories (e.g., circuit beliefs), preferably with control comparison |
| **Retention / transfer** | Delayed post-test; novel circuit layouts not used in training demos |
| AI vs. rules (optional) | Preregistered comparison with gates documented—distinct from MisconceptionBench or Shin et al. tasks |

Coach qualitative input is summarized in [`COACH_INTERVIEW_FINDINGS.md`](COACH_INTERVIEW_FINDINGS.md) with methods in [`COACH_INTERVIEW_METHODOLOGY.md`](COACH_INTERVIEW_METHODOLOGY.md). The Wispr Flow transcript and audio are **not** on GitHub. Student qualitative input remains summarized in `docs/evidence/research_to_features.md`. See [`PRIVATE_RESEARCH_GUIDE.md`](PRIVATE_RESEARCH_GUIDE.md) for paraphrase and quotation boundaries.

---

## 7. References

Black, P., & Wiliam, D. (1998). Assessment and classroom learning. *Assessment in Education: Principles, Policy & Practice*, *5*(1), 7–74. https://doi.org/10.1080/0969595980050102

Chi, M. T. H., de Leeuw, N., Chiu, M.-H., & LaVancher, C. (1994). Eliciting self-explanations improves understanding. *Cognitive Science*, *18*(3), 439–477. https://doi.org/10.1207/s15516709cog1803_3

Pacaci, C., Ustun, U., & Ozdemir, O. F. (2024). Effectiveness of conceptual change strategies in science education: A meta-analysis. *Journal of Research in Science Teaching*, *61*(6), 1263–1325. https://doi.org/10.1002/tea.21887

Shin, N., Qian, X., Miller, C. S., Li, H., Chu, Y., Krajcik, J., Tang, J., & Xing, Y. (2026). An artificial intelligence-enhanced assessment framework for analyzing middle school science students’ written responses. *Journal of Educational Measurement*, *63*(2), e70044. https://doi.org/10.1111/jedm.70044

Zhang, Y., Wang, Z., Zhang, C., Gao, Y., Ma, W., & Zhai, X. (2026). MisconceptionBench: Evaluating LLMs on science misconceptions and student response distributions. In *Proceedings of the 2026 Conference on Empirical Methods in Natural Language Processing* (pp. 16525–16539). Association for Computational Linguistics. https://aclanthology.org/2026.emnlp-main.712/. https://doi.org/10.18653/2026.emnlp-main.712

---

## Appendix — verification log (2026-12-21)

| Paper | DOI / URL resolved | Metadata source |
|-------|--------------------|-----------------|
| Chi et al. (1994) | Yes | Crossref + Wiley |
| Black & Wiliam (1998) | Yes | Crossref + Taylor & Francis |
| Pacaci et al. (2024) | Yes | Crossref abstract |
| Zhang et al. (2026) | Yes | ACL Anthology + DOI |
| Shin et al. (2026) | Yes | Crossref + Wiley |

**Manual follow-up (optional):** Read full Black & Wiliam (1998) for specific effect sizes cited in secondary sources; confirm Pacaci inclusion criteria and moderator tables from PDF if cited in future PSIC materials; confirm Shin et al. phase breakdown if reporting more than abstract-level accuracy claims.