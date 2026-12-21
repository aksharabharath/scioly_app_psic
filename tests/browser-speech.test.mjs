import test from "node:test";
import assert from "node:assert/strict";
import { browserSpeechRecognitionAllowed } from "../lib/privacy-features.mjs";
import { createVoice } from "../public/voice.js";

test("browser speech recognition gate defaults off on production-like env", () => {
  assert.equal(
    browserSpeechRecognitionAllowed({
      VERCEL: "1",
      CIRCUIT_LAB_HTTPS_ORIGIN: "https://pipscioly.vercel.app",
    }),
    false,
  );
  assert.equal(
    browserSpeechRecognitionAllowed({ PIP_BROWSER_SPEECH: "enabled" }),
    true,
  );
});

test("createVoice does not report supported when browser speech is disabled", () => {
  const Original = globalThis.webkitSpeechRecognition;
  globalThis.webkitSpeechRecognition = function MockRecognition() {
    this.start = () => {
      throw new Error("SpeechRecognition.start should not be called when disabled");
    };
  };
  try {
    const voice = createVoice({ isBrowserRecognitionAllowed: () => false });
    assert.equal(voice.supported, false);
    assert.equal(voice.start(), false);
  } finally {
    if (Original) globalThis.webkitSpeechRecognition = Original;
    else delete globalThis.webkitSpeechRecognition;
  }
});

test("createVoice allows recognition only when operator flag is enabled", () => {
  const Original = globalThis.webkitSpeechRecognition;
  let constructed = 0;
  globalThis.webkitSpeechRecognition = function MockRecognition() {
    constructed += 1;
    this.continuous = false;
    this.interimResults = false;
    this.onstart = null;
    this.onresult = null;
    this.onerror = null;
    this.onend = null;
    this.start = () => {
      this.onstart?.();
    };
    this.abort = () => {};
  };
  try {
    const voice = createVoice({ isBrowserRecognitionAllowed: () => true });
    assert.equal(voice.supported, true);
    const started = voice.start();
    assert.equal(started, true);
    assert.equal(constructed, 1);
    voice.stop();
  } finally {
    if (Original) globalThis.webkitSpeechRecognition = Original;
    else delete globalThis.webkitSpeechRecognition;
  }
});