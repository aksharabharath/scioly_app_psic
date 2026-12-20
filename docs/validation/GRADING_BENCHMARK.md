# Grading benchmark — Circuit Lab (local classifier baseline)

This document describes how Pip grades student work, how we built a **synthetic** benchmark for the **rule-based local classifier**, and baseline metrics from `node grading-benchmark.mjs`. It does **not** measure DeepSeek/Fireworks accuracy and does **not** use real student or interview data.

---

## Two grading paths in Pip

### A. Division B lesson grading (authored multiple choice)

**Where:** `public/olympiad.js`, `public/app.js`, `server.mjs` (`/api/coach`).

**Flow:**

1. Each practice lesson ships an authored **setup**, **question**, **choices** array, **correct** index, and **explanation** in `practiceLessons`.
2. On answer submit, the client calls `pickAnswer(text, choices)` (`olympiad.js`):
   - Accepts letter answers (`A`, `B`, …).
   - Normalizes choice text and matches a unique full or embedded choice string.
   - Returns a zero-based index or **`-1`** when ambiguous or unmatched.
3. If `pickAnswer` returns a definite index, `submitPractice()` grades locally against `challenge.correct` without calling the model.
4. If `pickAnswer` is `-1` and Fireworks is configured, `coachPracticeTurn()` POSTs to `/api/coach` with lesson context, choices, explanation, and the student text.
5. **Server validation** (`coachPractice` in `server.mjs`):
   - Parses JSON from Fireworks when available.
   - Accepts `choice` only when it is an integer in `[0, choices.length)`.
   - Accepts `hint` text cleaned via `cleanDisplayText` (no trailing `?` for grading responses).
   - Question / tutorial modes skip grading (`choice: null`).
6. **Failure paths:**
   - Missing/invalid JSON → catch block → falls back to authored `explanation` or anatomy `gasExchange` hints.
   - No API key → immediate offline payload with explanation.
   - Invalid `choice` index → treated as ungraded (`null`); client may show hint only.

This path is **separate** from Circuit Lab misconception labels (`uses-current`, etc.).

### B. Circuit Lab misconception classification

**Where:** `public/app.js` (`handleAnswer` → `/api/diagnose`), `grading.mjs` (local rules), `server.mjs` (DeepSeek + presentation hygiene).

**Flow:**

1. During an interactive Circuit Lab session, spoken or typed answers POST to `/api/diagnose` with `stage`, `answer`, `useAi`, and `circuit`.
2. **DeepSeek (when `useAi` and `FIREWORKS_API_KEY`):** `classifyWithDeepSeek()` requests JSON with `classification` and optional `presentation`.
3. **`parseModelResponse()`** accepts a classification only if it is in `allowedClassifications(stage)`; explore must be `unclear`. Malformed JSON or invalid labels → `null` → fallback.
4. **Local rule-based fallback** (`classifyLocally()` in `grading.mjs`): regex patterns with sentence-local negation checks; never described as AI.
5. Response includes `source: "deepseek"` or `source: "local"`.

**Stages and allowed local / model labels:**

| Stage | Allowed classifications | Notes |
|-------|-------------------------|--------|
| `predict` | `uses-current`, `near-battery`, `same-path`, `unclear` | `same-path` if equal-current or cannot-split cues |
| `transfer` | same as predict | `same-path` needs equal-current **and** single-path/no-branch **or** cannot-split alone |
| `open` | `open-no-current`, `unclear` | Needs **both** no-current and open/broken-path cues |
| `explore` | `unclear` only | Non-graded comparison turns |

**Ambiguity / conflict:** If more than one of `uses-current`, `near-battery`, and `same-path` patterns match, return `unclear`.

**Presentation output** (model only): `title`, `detail`, `reply` length limits; `focus` in `a|b|first|second|switch`; `scene` only on explore with whitelisted values. Numeric amp readouts stripped. Invalid fields dropped; empty presentation omitted.

---

## Benchmark construction

- **File:** `grading-benchmark-cases.mjs` — **44** developer-written synthetic strings (not student data).
- Each case: `id`, `stage`, `answer`, `expected`, `rationale`, `category`.
- **Expected labels** reflect **desired pedagogical grading** for documenting gaps; the runner compares them to **actual** `classifyLocally()` output.
- Categories include misconceptions, correct explanations, paraphrases, partial credit, negation, contradiction, false-positive probes, explore, questions, unrelated text.
- **Critical false-positive probes:** position-only statements (P14, P15) are labeled **expected `unclear`** even though the current regex may match `near-battery`.

---

## Metrics (what they mean)

| Metric | Meaning for this benchmark |
|--------|----------------------------|
| **Accuracy** | Share of synthetic cases where local output equals **expected** label |
| **Precision / recall / F1** | Per-label quality treating expected as ground truth |
| **Confusion matrix** | Rows = expected, columns = predicted |
| **Abstention rate** | Fraction predicted `unclear` (local “no committed label”) |
| **FP when expected unclear** | Predicted a specific misconception/label when we wanted abstention |

High abstention can be appropriate for a conservative tutor that asks follow-ups.

---

## Pre-improvement baseline (local classifier only)

**Frozen reference** before the deterministic classifier improvements (near-battery false positives, paraphrase coverage, O05 “stops flowing”). Reproduce historically only by checking out the prior `grading.mjs` revision.

Run date: reproducible via `node grading-benchmark.mjs` on that revision.

| Metric | Value |
|--------|-------|
| Total examples | 44 |
| Correct | 37 |
| Incorrect | 7 |
| **Overall accuracy** | **84.1%** |
| Abstention rate (predicted unclear) | 54.5% |
| False positives when expected = unclear | 2 |

**Per-class F1 (approx.):** uses-current 80.0%, near-battery 75.0%, same-path 88.9%, open-no-current 85.7%, unclear 84.4%.

### Mismatches (expected vs actual)

| ID | Stage | Expected | Predicted | Category |
|----|-------|----------|-----------|----------|
| P14 | predict | unclear | near-battery | false-positive (position before resistor) |
| P15 | predict | unclear | near-battery | false-positive (closer to battery) |
| P17 | predict | uses-current | unclear | paraphrase (“electricity gets used up”) |
| O05 | open | open-no-current | unclear | wording (“stops flowing” / broken path) |
| P19 | predict | same-path | unclear | negation + informal “meters match” |
| P20 | predict | uses-current | unclear | “lower on the other side” phrasing |
| T10 | transfer | same-path | unclear | “amperage stays identical” + branches |

---

## Pre-improvement weaknesses (addressed in next section)

1. **Position false positives:** “before the resistor” / “closer to the battery” triggered `near-battery` without an explicit current-magnitude claim.
2. **Narrow phrasing coverage:** Paraphrases like “electricity gets used up”, “lower on the other side”, and “meters match” often abstained.
3. **Open-stage coupling:** O05 missed no-current because `stops flowing` did not match `stops flow`.

---

## 16-case diagnostic / regression suite (synthetic)

The **44-case development benchmark** was used to tune `grading.mjs` (84.1% → 100% on that fixed set). That **100% is not independent validation** — it measures fit to the same examples used during improvement.

A separate **16-case suite** (`grading-holdout-cases.mjs`) uses developer-written answers that do **not** duplicate the original 44. It was first used as a **diagnostic** check (2026-12-20, commit `01bd627`: 10/16, six abstention misses, zero false positives on expected-`unclear`). After inspecting those misses, targeted pattern updates were applied; the **same 16 cases** now serve as **regression** coverage (see [docs/evidence/accuracy_progress.md](../evidence/accuracy_progress.md)). Do **not** treat a perfect score on this fixed set as proof of generalization to new wording.

| Property | Development benchmark (44) | Diagnostic suite (16) |
|----------|------------------------------|-------------------------|
| Purpose | Regression + tuning feedback | Diagnostic → regression |
| Real student data? | No | No |
| Run command | `node grading-benchmark.mjs` | `node grading-holdout-benchmark.mjs` |

### Latest diagnostic run (snapshot)

**2026-12-20** after grading improvements (`node grading-holdout-benchmark.mjs`; [docs/evidence/accuracy_benchmark.md](../evidence/accuracy_benchmark.md)).

| Metric | 16-case suite |
|--------|----------------|
| Correct / incorrect | **16 / 0** |
| **Overall accuracy** | **100.0%** |
| Abstention rate (predicted unclear) | 50.0% |
| False positives when expected = unclear | **0** |

**Historical baseline (pre-improvement, same cases):** 10/16 (62.5%), six expected-label → `unclear` misses, zero false positives on expected-`unclear`.

Neither benchmark estimates live classroom accuracy or DeepSeek/Fireworks performance.

### Independent 30-case reviewer set + iteration-2 regression

| Artifact | Role |
|----------|------|
| `docs/validation/independent_evaluation/independent_cases_reviewed.mjs` | Reviewer gold labels (**locked**); score with `run_independent_evaluation.mjs` |
| `grading-reviewed-regression-cases.mjs` | Failure-pattern **regression** (subset + negatives); **not** reviewer gold |

The 30-case set was **independent** on first scoring (10/30 at 0% coverage). After root-cause work, it serves as a **development/diagnostic** comparison (27/30 on the improved grader, same labels). A **new** reviewed set is required for the next independent claim.

---

## Post-improvement results (development benchmark only)

**Applies to the 44-case suite only** — not the held-out set.

After targeted rule updates (still synthetic benchmark only; **not** student or DeepSeek accuracy):

| Metric | Value |
|--------|-------|
| Total examples | 44 |
| Correct | 44 |
| Incorrect | 0 |
| **Overall accuracy** | **100.0%** on this fixed suite |
| Abstention rate (predicted unclear) | 47.7% |
| False positives when expected = unclear | 0 |

**Per-class F1:** all labels 100.0% on this suite (tp matches expected counts; fp=0, fn=0).

**Confusion matrix:** diagonal only — no off-diagonal cells.

**Regressions on previously correct cases:** none within the 44-case suite.

**Changes (summary):**

- `near-battery`: removed position-only cues; require explicit current-strength claims or `because/since` proximity/before-resistor *reasoning* (not neutral location descriptions).
- `uses-current`: added paraphrase patterns (`electricity gets used up`, `current is lower on the other side`, `gets used up passing through`, `eats current` with negation handling unchanged).
- `same-path`: `both meters match`, `amperage stays identical`, `current is the same`.
- `open`: `current stops flowing` / `stopped flowing`; `path is broken` explicit pattern.

---

## Limitations

- Synthetic answers ≠ real Division B student language, motivation, or retention.
- Benchmark scores **only** `classifyLocally()`; production may return DeepSeek labels when `useAi` is true.
- No API calls to Fireworks or Deepgram are made by the benchmark.
- Division B **multiple-choice** grading (`pickAnswer` / `/api/coach`) is not covered by this **44-case Circuit Lab** matrix; see `practice-grading.test.mjs` and `coach-practice.test.mjs`.
- Expected labels for false-positive tests encode **intent**; failing cases document backlog, not student failure.

---

## How to rerun

```sh
node grading-benchmark.mjs
node --test grading.test.mjs
```

Implementation module: `grading.mjs`.

---

## Revision history

| Date | Change |
|------|--------|
| 2026-12-17 | Initial benchmark documentation and 44-case baseline |
| 2026-12-17 | Post-improvement metrics; pre-improvement 84.1% baseline preserved above |
| 2026-12-17 | Added 16-case held-out synthetic benchmark (62.5% snapshot) |