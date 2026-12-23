import test from "node:test";
import assert from "node:assert/strict";
import {
  buildLocalPresentation,
  buildCompareStagePresentation,
  diagnosePredictFeedback,
} from "../lib/local-diagnose-feedback.mjs";
import { buildDiagnosePayload } from "../lib/diagnose.mjs";
import { classifyLocally } from "../grading.mjs";

test("unclear feedback differs on repeated attempts", () => {
  const answer = "maybe the meters match";
  const first = buildLocalPresentation("predict", answer, "unclear", 1);
  const second = buildLocalPresentation("predict", answer, "unclear", 2);
  assert.ok(first?.reply);
  assert.ok(second?.reply);
  assert.notEqual(first.reply, second.reply);
  assert.match(second.reply, /Name both points A and B/i);
});

test("hose analogy gets targeted unclear coaching", () => {
  const reply = buildLocalPresentation(
    "predict",
    "Think of one garden hose — the flow you measure at both ends matches if nothing leaks out sideways",
    "unclear",
    1,
  )?.reply;
  assert.match(reply ?? "", /analogy|amperage|same or different/i);
});

test("conflicting consumption and sameness is named", () => {
  const reply = buildLocalPresentation(
    "predict",
    "Same at both but the lamp soaks up amperage so B must be lower",
    "unclear",
    1,
  )?.reply;
  assert.match(reply ?? "", /more than one|one claim/i);
});

test("buildDiagnosePayload attaches presentation for local unclear", async () => {
  const payload = await buildDiagnosePayload({
    answer: "maybe?",
    useAi: false,
    stage: "predict",
    circuit: { voltage: 6, first: 10, second: 20 },
    unclearAttempt: 1,
  });
  assert.equal(payload.classification, "unclear");
  assert.equal(payload.source, "local");
  assert.ok(payload.presentation?.reply);
});

test("buildDiagnosePayload uses stronger scaffold on attempt 2", async () => {
  const base = {
    answer: "hmm",
    useAi: false,
    stage: "predict",
    circuit: { voltage: 6, first: 10, second: 20 },
  };
  const one = await buildDiagnosePayload({ ...base, unclearAttempt: 1 });
  const two = await buildDiagnosePayload({ ...base, unclearAttempt: 2 });
  assert.notEqual(one.presentation?.reply, two.presentation?.reply);
});

test("confident misconception still has no presentation object", async () => {
  const payload = await buildDiagnosePayload({
    answer: "A, because the resistor uses up some current.",
    useAi: false,
    stage: "predict",
    circuit: { voltage: 6, first: 10, second: 20 },
  });
  assert.equal(payload.classification, "uses-current");
  assert.equal(payload.presentation, undefined);
});

const PREDICTION_MATRIX = [
  {
    label: "series one path",
    answer:
      "In a series circuit the current is the same everywhere because charge has only one continuous path.",
    classification: "same-path",
    category: null,
  },
  {
    label: "uses up current",
    answer: "The first component uses up current so meter B reads less.",
    classification: "uses-current",
    category: null,
  },
  {
    label: "near battery",
    answer: "Current is higher at A because it is closer to the battery.",
    classification: "near-battery",
    category: null,
  },
  {
    label: "open switch wrong stage",
    answer: "With the switch open there is no current because the path is broken.",
    classification: "unclear",
    category: "open-circuit-wrong-stage",
  },
  {
    label: "off-topic wires",
    answer: "The wires are red and black.",
    classification: "unclear",
    category: "off-topic",
  },
  {
    label: "vague same",
    answer: "same",
    classification: "unclear",
    category: "letter-only-sameness",
  },
  {
    label: "uncertain guess",
    answer: "I am not sure but maybe A is higher.",
    classification: "unclear",
    category: "uncertain-guess",
  },
  {
    label: "conclusion without reason",
    answer: "Equal readings at A and B.",
    classification: "unclear",
    category: "conclusion-without-path-reason",
  },
];

test("prediction feedback matrix — categories are not all identical", () => {
  const unclearReplies = new Set();
  for (const row of PREDICTION_MATRIX) {
    const result = diagnosePredictFeedback(row.answer, 1);
    assert.equal(
      result.classification,
      row.classification,
      `${row.label} classification`,
    );
    if (row.category) {
      assert.equal(result.category, row.category, `${row.label} category`);
      assert.ok(result.reply?.length > 20, `${row.label} reply`);
      unclearReplies.add(result.reply);
    }
  }
  assert.ok(unclearReplies.size >= 5, "unclear replies should vary by category");
  const generic =
    "State whether current is the same at A and B, or higher at one point, and give a reason based on the single series path.";
  for (const reply of unclearReplies) {
    assert.notEqual(reply, generic);
  }
});

test("multi-turn unclear prediction increments coaching", () => {
  const first = diagnosePredictFeedback("same", 1);
  const second = diagnosePredictFeedback("I guess higher at A", 2);
  assert.equal(first.category, "letter-only-sameness");
  assert.equal(second.category, "uncertain-guess");
  assert.notEqual(first.reply, second.reply);
  assert.match(second.reply, /Name both points A and B|higher at one point/i);
});

test("compare explore stage — meter reflection vs off-topic", async () => {
  const circuit = { voltage: 6, first: 10, second: 20 };
  const meter = await buildDiagnosePayload({
    answer: "Both meters show the same reading here.",
    useAi: false,
    stage: "explore",
    circuit,
  });
  const off = await buildDiagnosePayload({
    answer: "What time is lunch?",
    useAi: false,
    stage: "explore",
    circuit,
  });
  assert.ok(meter.presentation?.reply.includes("0.20"));
  assert.ok(off.presentation?.reply.includes("0.20"));
  assert.notEqual(meter.presentation.reply, off.presentation.reply);
  assert.match(meter.presentation.reply, /match what you predicted|meters/i);
  assert.match(off.presentation.reply, /Look at the live readings|resistor/i);
});

test("compare stage local builder — reconsideration", () => {
  const r = buildCompareStagePresentation("I was wrong — I now think same at both.", "0.20");
  assert.equal(r.category, "compare-reconsider");
  assert.match(r.reply, /rethinking|now predict/i);
});

test("classifyLocally explore stays unclear", () => {
  assert.equal(classifyLocally("explore", "both meters match"), "unclear");
});

test("Round 1 P20: contradictory predict coaching and payload", async () => {
  const answer = "The current is the same but less after the load.";
  const result = diagnosePredictFeedback(answer, 1);
  assert.equal(result.classification, "unclear");
  assert.equal(result.category, "contradictory-equal-and-less");
  assert.match(result.reply ?? "", /cannot both be true|same and also less/i);
  const payload = await buildDiagnosePayload({
    answer,
    useAi: false,
    stage: "predict",
    circuit: { voltage: 6, first: 10, second: 20 },
  });
  assert.equal(payload.classification, "unclear");
  assert.ok(payload.presentation?.reply);
});

test("Round 1 P21: mixed power and equal amperage stays unclear", async () => {
  const answer =
    "Power gets used up going through the resistor, but amperage is equal at both points.";
  assert.equal(classifyLocally("predict", answer), "unclear");
  const payload = await buildDiagnosePayload({
    answer,
    useAi: false,
    stage: "predict",
    circuit: { voltage: 6, first: 10, second: 20 },
  });
  assert.equal(payload.classification, "unclear");
});

test("Round 1 X05: corrected misconception classifies same-path", () => {
  const answer =
    "I used to think B was lower after the load eats current, but actually in series the amperage is the same at A and B since charge can't peel off sideways.";
  assert.equal(classifyLocally("predict", answer), "same-path");
  assert.equal(diagnosePredictFeedback(answer, 1).classification, "same-path");
});

test("Round 1 E04: compare explore coaches uses-current with meter reading", async () => {
  const answer = "The resistor uses up current so B must be lower.";
  const payload = await buildDiagnosePayload({
    answer,
    useAi: false,
    stage: "explore",
    circuit: { voltage: 6, first: 10, second: 20 },
  });
  assert.equal(payload.classification, "unclear");
  assert.match(payload.presentation?.reply ?? "", /0\.20/);
  assert.match(payload.presentation?.reply ?? "", /not used up|same.*amperage|both meters/i);
  const neutral = await buildDiagnosePayload({
    answer: "Both meters show the same reading here.",
    useAi: false,
    stage: "explore",
    circuit: { voltage: 6, first: 10, second: 20 },
  });
  assert.match(neutral.presentation?.reply ?? "", /predicted|match what you predicted/i);
  assert.doesNotMatch(neutral.presentation?.reply ?? "", /not used up current/i);
});

test("energy-vs-current coaching does not offer less current as valid prediction", () => {
  const reply = buildLocalPresentation(
    "predict",
    "The load burns energy so the reading drops.",
    "unclear",
    1,
  )?.reply;
  assert.match(reply ?? "", /not used up|same charge flows/i);
  assert.doesNotMatch(reply ?? "", /less after the resistor/i);
});