# Student post-use interviews — findings summary (public)

**Source:** Seven de-identified students (**S01–S07**) after Circuit Lab use. **Does not include** the separate **December 14, 2026** student interview (assembly reference [3]).  
**Form:** Researcher **paraphrase** of student-reported experiences. Responses were **edited with AI** for grammar and readability; public text is **not** verbatim quotation.  
**Scope:** Guest **Series Circuits** experience for this cohort—not all Pip features; not the same activity as every other student interview in the project.

See [STUDENT_INTERVIEW_METHODOLOGY.md](STUDENT_INTERVIEW_METHODOLOGY.md) and [STUDENT_INTERVIEW_PROTOCOL.md](STUDENT_INTERVIEW_PROTOCOL.md). **Full student responses are not published** in this repository.

---

## How to read this document

- **Findings A–F** summarize patterns across interviews.
- **Supporting observations** describe what students **reported**; experiences varied by participant.
- **Design implications** are **researcher interpretations** for Pip—they are **not** proof that Pip already satisfies those needs or that outcomes were measured.

---

## Finding A — Interactive experimentation

**Summary:** Students often described changing resistor values and switch settings as useful or engaging. Several reported trying different values, watching meter readings change, checking predictions against results, or returning to controls after feedback.

**Participants cited for this theme:** S01, S02, S04, S05, S06, S07.

**Supporting observations (paraphrased):**

- Multiple students mentioned sliders or configuration changes as a favorite or memorable part of Circuit Lab.
- Some described re-running the activity with new numbers to see whether their prediction matched the calculated current.
- A few linked experimentation to understanding better than reading numbers alone.

**Gaps:** Self-reported engagement only; no logged interaction analytics in public evidence; not all seven emphasized experimentation equally.

**Design implication (interpretive):** Continue interactive experiments where students test predictions and see immediate, physics-consistent results (series model in `public/diagram.js`).

---

## Finding B — Demand for more visual explanations

**Summary:** Several students wanted clearer **visual** representations of current, bulbs, diagrams, or analogies. Numeric ammeter displays alone were not always enough to picture what electricity was doing in the circuit.

**Participants cited for this theme:** S01, S04, S06.

**Supporting observations (paraphrased):**

- Students asked for pictures, animations, or diagrams alongside numbers.
- Visual-spatial and newer-to-circuit learners especially noted difficulty picturing flow from text and digits alone.
- Some suggested lightbulb brightness or path diagrams as helpful additions.

**Gaps:** Does not specify which visual format works best; no A/B test of visuals.

**Design implication (interpretive):** Supplement numerical feedback with visual representations of scientific processes (aligned with existing UX priorities noted in submission narrative).

---

## Finding C — Explanation difficulty varies by experience

**Summary:** **Vocabulary and depth** needs diverged. Some students struggled with terms such as inverse proportionality, potential difference, or resistance language. Others found explanations too basic and wanted harder Division B-style challenge.

**Participants cited for this theme:** S02, S03, S04, S07.

**Supporting observations (paraphrased):**

- Younger or beginner students reported unfamiliar science words in feedback or prompts.
- Experienced or fast-finishing students wanted more advanced problems and less repetition.
- The same explanation layer did not fit every participant in this small sample.

**Gaps:** No validated reading level mapping; themes are self-report, not comprehension tests.

**Design implication (interpretive):** Explore layered explanations, vocabulary support, and optional harder extensions within Circuit Lab and catalog content.

---

## Finding D — Feedback specificity

**Summary:** Some students felt feedback did not always match **partially correct** reasoning or sounded **generic**. Others wanted another worked example or a way to ask follow-up questions after an incorrect answer.

**Participants cited for this theme:** S01, S03, S05.

**Supporting observations (paraphrased):**

- Students described cases where they thought they explained part of the idea correctly but still received broad wrong-answer messaging.
- A few wanted Pip to point more precisely to which part of their explanation missed the target.
- Interest in follow-up examples or clarification was expressed when text feedback ended the turn.

**Gaps:** Does not measure classifier label agreement per student; perceptions may differ from rule-level behavior on specific strings.

**Design implication (interpretive):** Improve recognition of partially correct explanations where evidence supports it, and add more targeted follow-up prompts (within conservative `unclear` policy when rules do not match).

---

## Finding E — Input friction

**Summary:** Some students found **typing** explanations difficult or worried about using exact scientific terminology. At least one preferred choosing a structured reason or **speaking** an explanation instead of free text alone.

**Participants cited for this theme:** S01, S02, S03.

**Supporting observations (paraphrased):**

- Free-text boxes felt slow or stressful for younger students.
- Students worried about spelling or using the right science words even when they had an idea.
- Structured choices or voice were mentioned as easier modalities.

**Gaps:** Guest path audited as text-only in production spot-check; voice optional on full server only.

**Design implication (interpretive):** Explore guided sentence starters, structured misconception choices, or supported voice input where deployment and privacy policies allow.

---

## Finding F — Challenge and real-world applications

**Summary:** Experienced, support-seeking, visual, or fast-finishing students often wanted **greater difficulty**, more question variety, additional circuit configurations, or connections to **real-world** scenarios.

**Participants cited for this theme:** S03, S05, S06, S07.

**Supporting observations (paraphrased):**

- Requests for harder questions, more layouts, or mixed configurations beyond the demonstrated series lesson.
- Interest in problems that feel like Science Olympiad tests or everyday devices.
- Fast finishers wanted more to do after mastering the basic flow.

**Gaps:** Catalog has 23 events and transfer MCQs; this cohort only used Circuit Lab interactively in the tested path.

**Design implication (interpretive):** Consider difficulty progression, additional circuit lessons (e.g., switches already on full server), and real-world problem framing where scope allows.

---

## Cross-cutting themes (synthesis)

| Theme | Across interviews |
|-------|-------------------|
| Hands-on circuit control | Frequently positive; pairs with prediction and feedback |
| Explanation fit | Too hard vs too easy depending on student |
| Feedback depth | Desire for specificity and follow-up, not only right/wrong |
| Representation | Numbers plus visuals |
| Input modality | Text not ideal for all |
| Stretch goals | Harder and broader practice for ready learners |

Students did **not** report identical experiences. **No** interview established uniform improvement in understanding.

---

## Feedback and wrong-answer routines (questions 11–13)

**Student-reported variety (not one universal pattern):**

- Some described re-reading feedback, retrying with new resistor values, or talking with a partner or coach afterward.
- Others noted moving on when frustrated or when wording was unclear.
- A few linked a breakthrough to combining Pip’s comment with changing the circuit and watching meters update.

These accounts **support design attention** to post-error paths; they **do not** measure how often misconceptions were corrected.

---

## Design implications table (interpretive)

| Finding | Possible Pip direction | Limitation |
|---------|------------------------|------------|
| A | Keep interactive series exploration central | Series model only on guest demo |
| B | Invest in visuals for current and energy ideas | Not shipped as full diagram overhaul |
| C | Layer vocabulary and challenge | Requires content and UX design |
| D | Sharpen feedback branches in `public/app.js` / rules | Rule-based, not semantic ML |
| E | Optional structured or voice input | Guest config constraints |
| F | Progression and more circuit scenarios | Scope beyond current guest lesson |

Implementation traceability: [research_to_features.md](../evidence/research_to_features.md).

---

## Limitations

- **n = 7**; not representative sampling.
- **Circuit Lab only** for hands-on testing in this cohort.
- **Perceptions only**—no measured learning gains or causal claims.
- **AI-edited** source text; no public verbatim transcript.
- **Separate** from the December 7 coach interview and from **synthetic** classifier evaluation.
- Does **not** validate the rule-based classifier across all Division B events or on unseen authentic writing at scale.
- Does **not** prove Pip is effective or classroom-ready.

---

## Relationship to other qualitative input

| Source | Scope |
|--------|--------|
| [COACH_INTERVIEW_FINDINGS.md](COACH_INTERVIEW_FINDINGS.md) | One coach, December 7, 2026; team preparation—not Pip post-use |
| Submission assembly [3] | **One student**, December 14, 2026; **not** in S01–S07 |
| This document (S01–S07) | Seven students after Circuit Lab only |

Overlapping **themes** (visuals, vocabulary, moving on after wrong answers) are **not** mutual validation and must **not** merge the December 14 record with findings A–F.

---

## Revision history

| Date | Change |
|------|--------|
| 2026-12-23 | Initial public findings summary for seven post-use interviews (paraphrase only; no transcript in repo) |