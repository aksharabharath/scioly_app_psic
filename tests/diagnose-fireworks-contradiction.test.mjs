import test from "node:test";
import assert from "node:assert/strict";
import { buildDiagnosePayload } from "../lib/diagnose.mjs";

const P20 = "The current is the same but less after the load.";
const X05 =
  "I used to think B was lower after the load eats current, but actually in series the amperage is the same at A and B since charge can't peel off sideways.";

const aiEnv = {
  FIREWORKS_API_KEY: "test-key",
  PIP_EXTERNAL_AI: "enabled",
};

const circuit = { voltage: 6, first: 10, second: 20 };

function mockFireworksClassification(classification, presentation) {
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (String(url).includes("fireworks.ai")) {
      const body = JSON.stringify({
        classification,
        ...(presentation ? { presentation } : {}),
      });
      return {
        ok: true,
        async json() {
          return { choices: [{ message: { content: body } }] };
        },
      };
    }
    return original(url, init);
  };
  return () => {
    globalThis.fetch = original;
  };
}

test("P20: mocked Fireworks same-path cannot override local contradiction safeguard", async () => {
  const restore = mockFireworksClassification("same-path", {
    title: "Compare",
    reply: "Both meters match.",
  });
  try {
    const payload = await buildDiagnosePayload({
      answer: P20,
      useAi: true,
      stage: "predict",
      circuit,
    }, aiEnv);
    assert.equal(payload.source, "local");
    assert.equal(payload.classification, "unclear");
    assert.equal(payload.presentation?.category, "contradictory-equal-and-less");
    assert.match(payload.presentation?.reply ?? "", /cannot both be true|same and also less/i);
  } finally {
    restore();
  }
});

test("X05: corrected misconception stays same-path when Fireworks is not blocked", async () => {
  const restore = mockFireworksClassification("unclear", {
    title: "Clarify",
    reply: "Say more about the path.",
  });
  try {
    const payload = await buildDiagnosePayload({
      answer: X05,
      useAi: true,
      stage: "predict",
      circuit,
    }, aiEnv);
    assert.equal(payload.source, "deepseek");
    assert.equal(payload.classification, "unclear");
  } finally {
    restore();
  }

  const restoreSamePath = mockFireworksClassification("same-path");
  try {
    const payload = await buildDiagnosePayload({
      answer: X05,
      useAi: true,
      stage: "predict",
      circuit,
    }, aiEnv);
    assert.equal(payload.source, "deepseek");
    assert.equal(payload.classification, "same-path");
  } finally {
    restoreSamePath();
  }

  const localOnly = await buildDiagnosePayload({
    answer: X05,
    useAi: false,
    stage: "predict",
    circuit,
  });
  assert.equal(localOnly.classification, "same-path");
  assert.equal(localOnly.source, "local");
});