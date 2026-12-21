import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { practiceLessons } from "../public/olympiad.js";
import { signedInProviderNotice } from "../public/provider-notice.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("Trace gas exchange lesson includes a student-facing question in catalog data", () => {
  const anatomy = practiceLessons.get("anatomy-and-physiology-b");
  assert.ok(anatomy);
  assert.equal(anatomy.title, "Trace gas exchange");
  assert.match(anatomy.setup, /alveoli/i);
  assert.match(anatomy.question, /oxygen/i);
  assert.equal(anatomy.choices.length, 3);
});

test("practice lessons show question before Start session in drawPractice", async () => {
  const appSource = await readFile(join(root, "public/app.js"), "utf8");
  assert.doesNotMatch(appSource, /question\.hidden = !started/);
  assert.match(appSource, /question\.hidden = !showChallenge/);
  assert.match(appSource, /Press Start session to answer\. Choices:/);
  assert.match(appSource, /Read the question below, then press Start session/);
});

test("all Division B practice lessons have nonempty questions", () => {
  for (const lesson of practiceLessons.values()) {
    assert.ok(lesson.question?.trim(), `missing question for ${lesson.id}`);
  }
});

test("signed-in provider notice reflects disabled flags without implying processing", () => {
  const off = signedInProviderNotice({
    aiAvailable: false,
    transcriptionAvailable: false,
    ttsAvailable: false,
    browserSpeechRecognitionAvailable: false,
  });
  assert.match(off, /External AI is off/i);
  assert.match(off, /Voice features are off/i);
  assert.match(off, /type your answers/i);
  assert.doesNotMatch(off, /Fireworks/i);
  assert.doesNotMatch(off, /Deepgram/i);
});

test("signed-in provider notice names Deepgram only when hosted voice is on", () => {
  const voiceOn = signedInProviderNotice({
    aiAvailable: false,
    transcriptionAvailable: true,
    ttsAvailable: false,
    browserSpeechRecognitionAvailable: false,
  });
  assert.match(voiceOn, /Deepgram/i);
  const voiceOff = signedInProviderNotice({
    aiAvailable: true,
    transcriptionAvailable: false,
    ttsAvailable: false,
    browserSpeechRecognitionAvailable: false,
  });
  assert.doesNotMatch(voiceOff, /Deepgram/i);
});