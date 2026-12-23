---
title: ""
fontsize: 12pt
geometry: margin=1in
mainfont: "Helvetica"
---

<!-- EXPORT: Set body, table, and caption text to 12 pt minimum. Do not shrink to fit. -->

<div style="text-align: center; margin-top: 2in;">

# Pip: Reasoning-First Science Olympiad Practice

**2027 Presidential Science Investment Challenge**

**Student Standard Track**

<br><br>

**Akshara Bharath**  
American High School · Grade 10

<br>

**Team Leader:** Caroline Jeyadoss  
American High School

<br><br>

**Project website:** [https://pipscioly.vercel.app](https://pipscioly.vercel.app)

**Demonstration video:** [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs)

</div>

\newpage

# 1. Summary

Two students can choose the same wrong answer for different reasons. One might think a resistor uses up current. Another might think current is stronger near the battery. An answer key tells both students which choice is correct, but it may leave their different explanations unresolved.

I built Pip, a browser-based practice site for Science Olympiad Division B, to respond to the reasoning behind an answer—not just the letter choice. In the public Series Circuits lesson, a student predicts the current and explains why. Pip checks the explanation, gives feedback, and then shows meter readings in an interactive circuit simulation. The student can change a resistor and compare the readings. Guests can browse a catalog of 23 Division B events; only Series Circuits is interactive without an account. [1]

Pip uses authored rules that look for language patterns tied to particular scientific ideas. If the wording is incomplete or contradictory, Pip asks for clarification instead of guessing. A separate circuit simulation calculates the meter readings. The demonstrated guest lesson uses these rules. Optional cloud-based interpretation is a separate feature and is not part of the rule-based guest demonstration. [1, 4]

I spoke with one coach and one student after they tried Pip. These conversations gave me useful design input, but they do not show how common those needs are or whether students learn more. [2, 3]

When I tested the explanation checker on invented student-style answers, it often returned "unclear," even when the reviewer thought a more specific label fit. That pattern showed up again in later waves and told me what to work on next. [5]

**Responsible use of AI and hosted services.** The guest lesson uses rules I wrote and can inspect—not an open-ended chat model. Optional cloud services can be turned on separately. Explanations are sent to Pip's hosted service for checking; they are not checked entirely on the student's device. My tests used invented answers. I have not measured learning gains or established COPPA or FERPA compliance.

\newpage

# 2. Objective and Problem

Science Olympiad Division B includes study-based and hands-on events. Preparing for unfamiliar problems requires students to explain and apply ideas, as well as remember facts. My design question was:

> **How can a digital practice tool ask for a student's reasoning and respond to the misconception behind an answer?**

One coach told me that after a wrong answer, some students check the key, say they understand, and move on unless someone asks why they picked that answer. The same coach said there is not enough time to review every student's reasoning across many events. I paraphrased that conversation; it is one coach's view, not every team's. [2]

On December 14, 2026, I interviewed one student after they had used Pip. They said they sometimes moved on after checking an answer without going back to the original mistake. They wanted shorter, more visual explanations, found targeted feedback more helpful than a generic "wrong" message, and said some vocabulary felt too advanced. I summarize themes here rather than quoting the interview. It was a look-back conversation, not a think-aloud study. [3]

| Observed need or feedback | How it informed Pip |
|---------------------------|---------------------|
| Checking an answer can leave the reason for a mistake unexplained. | Ask for a prediction and a reason before showing the meter readings. |
| Coach contact time is limited. | Provide a practice activity students can use between meetings. |
| Abstract explanations and advanced vocabulary can be difficult. | Pair short feedback with a circuit the learner can change and inspect. |

Those conversations helped me pick a narrow problem to build toward. They did not measure learning gains or represent all students' needs.

\newpage

![Figure 1. Identical selected answers can imply different instructional responses when free-text explanations differ.](assets/fig_01_same_answer_different_reasoning.png)

*Figure 1. Two students select the same multiple-choice answer but give different explanations, so the feedback they need is not the same.*

# 3. The Solution

## From a prediction to an experiment

The Series Circuits lesson starts with a prediction before any ammeters appear. Suppose a student writes, "A, because the resistor uses up some current." Pip treats that as the "current gets used up" idea and responds by showing equal current at both measurement points in an ideal series circuit. The resistor transfers electrical energy; it does not consume current. [1, 4]

![Figure 2. Platform scope—full catalog browse for guests; interactive guest path limited to Series Circuits.](assets/fig_03_platform_scope.png)

*Figure 2. Twenty-three-event Division B catalog; guest interactive access is Series Circuits only.*

| Configuration | Battery | Resistors | Current (A & B) |
|---------------|---------|-----------|-----------------|
| Initial | 6 V | 10 Ω + 20 Ω | **0.20 A** |
| Changed | 6 V | 10 Ω + 30 Ω | **0.15 A** |

For this ideal series circuit, Ohm's law gives I = V / R_total: current equals the battery voltage divided by the sum of the two resistances. The model assumes an ideal single loop and does not include wire resistance. [6]

The student can tie their words to readings they can see on the screen. That is how the guest lesson works in practice. One run through the activity does not prove the student learned the principle.

## 3.1 System Architecture and SI Methods

**How Pip interprets an explanation.** I wrote rules in code that I can read and test. They look for patterns tied to ideas like current being "used up," current being stronger near the battery, or current being the same along one path. They also flag contradictions. If the text does not support one label, Pip returns "unclear" and asks the student to say more. The rules do not train on student data. [4]

::: {layout-ncols=2}

![Figure 3. Guest diagnosis path and in-browser circuit math; dashed lines are optional AI, voice, and signed-in Turso.](assets/fig_09_system_architecture.png){width=100%}

![Figure 4. classifyLocally: normalize text, stage-specific pattern match with negation, return label or unclear on zero or conflicting matches.](assets/fig_10_classifier_flow.png){width=100%}

:::

*Figures 3–4. Authored rules select feedback; the circuit simulation calculates meter readings separately. The guest lesson uses text input; cloud and voice services are optional.*

If optional cloud AI is enabled and configured for the guest page, a DeepSeek model through Fireworks can classify explanations on the server instead of using the local rules. The guest lesson I describe in this report uses the local rules; meter readings always come from the in-browser simulation. [1, 4]

I thought about answer-key-only practice and open-ended AI tutoring. Answer keys give the correct letter but often skip the mistake behind it. Chat-style models can sound right when they are wrong. I chose inspectable rules so I could connect wording to feedback and test where they fail. I did not run a controlled study comparing those options.

## 3.2 Demonstration and Learning Experience

The guest Series Circuits activity has three steps: predict, compare, and switch.

1. **Predict** — The student answers a current question before any ammeters show.
2. **Compare** — They type an explanation; Pip checks it using the guest lesson's rules, shows feedback, and displays ammeter readings calculated in the browser.
3. **Switch** — They change a resistor value and watch both readings update.

![Figure 5. Learning workflow from question through explanation, diagnosis, feedback, and circuit interaction.](assets/fig_04_learning_workflow.png)

*Figure 5. Series Circuits guest workflow: predict, compare, and switch.*

![Figure 6. Production guest screen: explanation input, feedback, and ammeters at 0.20 A.](assets/screenshots/s05_explanation_feedback.png)

*Figure 6. Screenshot—explanation classification with meter readings after submitting an explanation.*

## 3.3 Testing and Evaluation

I checked the explanation checker against invented student-style answers with reviewer-assigned labels. Automated tests checked whether the app behaved as coded. Interviews informed design choices. None of that shows whether real students learn more from Pip. [3, 5, 7]

| Check | Recorded result | What it shows |
|-------|-----------------|---------------|
| Development examples | 44/44 matched | Examples used while building the rules. |
| Diagnostic examples | 16/16 matched | Previously tested examples still worked after changes. |
| Wave 1 initial rules | 10/30 matched | Initial agreement with reviewer-assigned labels. |
| Wave 1 after revision | 27/30 matched | Improvement on the same examples used to guide revisions. |
| Wave 2 — V1 | 18/35 matched (51.4%) | Result for earlier rule version. |
| Wave 3 — V2 | 19/45 matched (42.2%) | Result for revised rule version on a later synthetic set. |
| Wave 3 always-unclear comparison | 18/45 matched (40.0%) | Agreement when every answer is classified as unclear. |

The 44 development examples and 16 diagnostic examples supported rule writing and regression checks. They are not independent validation sets.

In Wave 1, the reviewer locked expected labels before scoring. On the first pass, Pip returned "unclear" for all 30 explanations. Ten of those matched reviewer-assigned unclear labels; twenty did not get a more specific label. The reviewer was the same coach who gave interview input. [5]

After I revised the rules, agreement on those same 30 examples rose to 27/30. Because I had already used those examples to guide edits, that score does not predict performance on new wording. The three leftover mismatches were a hose analogy, "just after the battery" wording, and energy language that did not clearly say current was used up. [5]

Wave 2 tested V1 on 35 synthetic examples. Pip matched reviewer-assigned labels in 18 of 35 cases and returned "unclear" on 33 of 35. Labels were finalized after an earlier exploratory review, so I do not call that wave fully blind. [5]

Wave 3 tested V2 on 45 synthetic examples, with labels set before the single scoring run. V2 matched reviewer-assigned labels in 19 of 45 cases, compared with 18 of 45 when every response was classified as unclear, and returned "unclear" on 44 of 45 cases. The checker was usually too cautious to give specific feedback. Wave 3 used one reviewer; all of these waves used synthetic text—not real student papers—so the numbers do not establish performance on real student responses. [5]

My main takeaway: I need better rules for varied wording without guessing. Next tests should use fresh examples and independent reviewers. Passing automated app tests and walking through the guest flow shows the software runs; it does not prove every explanation is classified correctly or that Pip teaches effectively. [5, 7]

\newpage

# 4. Safety, Limitations, and Error Analysis

<div class="safety-pack">

## Safety

The demo is a simulated circuit, so students are not handling live equipment. It is not a safety guide for a physical lab. A real activity would need its own instructions and supervision.

I tried to write feedback that does not shame a wrong prediction. When Pip returns "unclear," that can mean the wording was unfamiliar—not that the student lacks understanding. Asking for clarification over and over can still annoy users; the student I interviewed wanted shorter language and clearer visuals, and I agree that matters. [3, 8]

## Privacy and data handling

Guest practice requires no account, but the typed explanation is sent to Pip's hosted service for checking. Learners are told not to enter personal information. The guest lesson does not save explanations to the application's signed-in account-progress database. Hosting providers may still keep operational records, and I have not independently confirmed production storage and logging. [1, 8]

Optional cloud language-model processing depends on operator configuration. A December 2026 spot-check of the public guest configuration reported optional cloud language-model processing off. When enabled, an external provider can receive lesson text and context. Optional voice services in signed-in sessions can send audio or text to Deepgram. [8]

![Figure 7. Guest privacy notice.](assets/screenshots/s08_privacy_dialog.png)

*Figure 7. Production privacy dialog.*

## Limitations

I have one coach interview and one student interview. Classifier tests use invented explanations and reviewer-assigned labels; Wave 3 had one reviewer. Wave 3 still left almost every answer as "unclear," and the circuit model only covers the Series Circuits scenario I built. I have not shown performance on real student writing, learning gains, or classroom readiness.

I do not claim COPPA or FERPA compliance. Schools would need their own privacy review, permissions, supervision, and onboarding before using Pip in a study or classroom setting.

## Addressing these limitations

Next I would write more varied practice explanations, have more than one person review expected labels, and test rule changes only on examples that were not used to write those rules. I would also run supervised sessions to see whether students understand the feedback and the circuit controls. For now, the checker is a practice aid I am still testing—not a grade for understanding.

</div>

# 5. Learning Achievements and Reflection

## Responsibilities and support

I built Pip myself as the student developer: the catalog, the guest Series Circuits flow, the explanation rules, the circuit UI, the privacy notice, the synthetic test runs, and this report. Cursor, OpenAI Codex, and ChatGPT helped with code and wording, but I checked the physics and verified behavior in the running app. [9]

Caroline Jeyadoss, my Team Leader, helped with registration, testing coordination, and interview guidance. She did not write the software. The coach and student participants shared experiences; they did not build Pip.

## What testing taught me

The hardest part was matching the same scientific idea when people phrase it differently. Getting 44/44 on development examples did not mean the rules would work on new sentences. Wave 1 started with "unclear" on every one of 30 examples. Wave 3 still returned "unclear" on 44 of 45. I need to be careful not to over-interpret text, but saying "unclear" too often makes the feedback less helpful. [5]

Improving the rules on the original 30 examples did not fix performance on the later 45. The hose analogy, battery-position wording, and energy wording in Wave 1 showed me that adding a phrase to a rule only helps when that phrase truly matches what the student wrote. I now separate "I made progress while building" from "this works on unfamiliar answers."

## Responsible use of AI tools

Assistants helped me code and draft faster. They did not run the interviews or score the evaluation sets. I still had to read the circuit code, run the app, and compare claims to what is actually shipped versus what is optional.

Feedback text comes from the rules; ammeter numbers come from the simulation. The student interview reminded me that correct physics does not matter if the words and visuals are hard to follow. One good test run does not prove the whole lesson works. [4, 6, 9]

# 6. Next Steps and Feasibility

My evaluations left two clear tasks: improve how the checker handles varied wording, and find out whether students can actually use the guest flow.

## Priority 1 — Improve explanation feedback

Figure out why the checker says "unclear" so often—especially for analogies, battery-position phrases, and energy language. Change rules only when the student's words support the science. Score changes on new labeled examples that were not used to write those rules. Keep separate labels for a supported interpretation, "unclear," and clearly wrong ideas.

## Priority 2 — Test student usability

If I can arrange permission and supervision, I would watch a few students use the guest lesson: Can they understand the feedback words? Can they type a reason? Do they see what happens when they change a resistor? Do they know the difference between Pip's comment and the calculated ammeter values? That would inform design; it would not prove learning gains.

## Priority 3 — Verify and improve the public demonstration

I would walk through the live site and confirm it matches what I describe: predict before meters, explanation and feedback, resistor change from 0.20 A to 0.15 A, guest notice. At a regional presentation, I could run the activity live and ask listeners whether the circuit model and explanations made sense.

## Wider use

I would add more interactive events only after the model and rules are checked for that topic. Broader use would also need clearer onboarding, school privacy review, more usability work, and evidence students can apply the ideas outside the demo.

# 7. References and Acknowledgements

**Project, research, and scientific sources**

[1] Pip project and demonstration. [pipscioly.vercel.app](https://pipscioly.vercel.app); [github.com/aksharabharath/scioly_app_psic](https://github.com/aksharabharath/scioly_app_psic).
[2] Science Olympiad coach interview. De-identified paraphrase; one participant's perspective.
[3] Student post-use interview, December 14, 2026. De-identified retrospective account; themes only.
[4] Pip explanation-checking and circuit design. Project repository; authored patterns; separate circuit calculations.
[5] Pip synthetic evaluation records. Wave 1 initial evaluation and subsequent development re-scoring; Wave 2 V1 evaluation; Wave 3 V2 evaluation and post-evaluation diagnostic, December 2026. Includes synthetic explanations, reviewer-assigned labels, rule-version information, and results. These records document development and testing limitations, not validation with real students.
[6] OpenStax Physics, section 19.2, "Series Circuits." [openstax.org/books/physics/pages/19-2-series-circuits](https://openstax.org/books/physics/pages/19-2-series-circuits).
[7] Pip software testing records. Software checks serve different purposes from learning assessment.

**Safety, project context, and acknowledgements**

[8] Pip privacy and safety records. Configuration checks do not verify live deployment.
[9] Pip process and contribution records. Student development, assistant support, research input.
[10] Science Olympiad 2027 Division B events. [soinc.org/events/2027-division-b-events](https://www.soinc.org/events/2027-division-b-events).
[11] Presidential Science Investment Challenge Standard Track requirements. [orise.orau.gov/si-challenge/complete-the-challenge/requirements.html](https://orise.orau.gov/si-challenge/complete-the-challenge/requirements.html).

**Tools and assistance.** Cursor, OpenAI Codex, and ChatGPT assisted with development and drafting. DeepSeek was used to generate artwork for Pip visual assets. Fireworks hosts the optional DeepSeek language-model integration; Deepgram supplies optional voice services. Those runtime services are distinct from the authored rules demonstrated in the guest activity. I remain responsible for checking the report's claims and scientific explanations.

**Acknowledgements.** Thank you to Caroline Jeyadoss for Team Leader support (registration, testing coordination, and interview guidance) and to the de-identified coach and student for talking with me about their experiences. Their comments informed Pip's design; they do not prove the tool works for everyone.
