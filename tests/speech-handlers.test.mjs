import test from "node:test";
import assert from "node:assert/strict";
import { Readable, Writable } from "node:stream";
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { speakWithDeepgram } from "../lib/speech-handlers.mjs";
import { HOSTED_VOICE_UNAVAILABLE } from "../lib/privacy-features.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const voiceEnv = {
  PIP_HOSTED_VOICE: "enabled",
  DEEPGRAM_API_KEY: "test-deepgram",
};

function mockSpeechRes() {
  const chunks = [];
  const res = new Writable({
    write(chunk, _enc, cb) {
      chunks.push(chunk);
      cb();
    },
  });
  res.status = 0;
  res.headers = {};
  res.setHeader = (key, value) => {
    res.headers[key] = value;
  };
  res.writeHead = (status, extra = {}) => {
    res.status = status;
    Object.assign(res.headers, extra);
  };
  res.flushHeaders = () => {};
  res.once = () => res;
  res.off = () => {};
  res.getBody = () => Buffer.concat(chunks);
  return res;
}

function speechRequest(body, accept = "audio/pcm") {
  const req = Readable.from([Buffer.from(JSON.stringify(body))]);
  Object.assign(req, {
    method: "POST",
    headers: { "content-type": "application/json", accept },
  });
  return req;
}

test("Deepgram speak URL uses Aura-2 Helena model", async () => {
  const source = await readFile(join(root, "lib/speech-handlers.mjs"), "utf8");
  assert.match(source, /model=aura-2-helena-en/);
  assert.doesNotMatch(source, /aura-asteria-en/);
});

test("speakWithDeepgram requests Helena at 24 kHz linear16 PCM", async () => {
  let speakUrl = "";
  let requestBody = null;
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    speakUrl = String(url);
    requestBody = JSON.parse(init.body);
    return {
      ok: true,
      body: Readable.from([Buffer.from([0, 0, 0, 0])]),
    };
  };
  try {
    const res = mockSpeechRes();
    await speakWithDeepgram(speechRequest({ text: "Hello Pip." }), res, voiceEnv);
    assert.match(speakUrl, /api\.deepgram\.com\/v1\/speak\?/);
    assert.match(speakUrl, /model=aura-2-helena-en/);
    assert.match(speakUrl, /encoding=linear16/);
    assert.match(speakUrl, /sample_rate=24000/);
    assert.match(speakUrl, /container=none/);
    assert.equal(requestBody.text, "Hello Pip.");
    assert.equal(res.status, 200);
    assert.equal(res.headers["Content-Type"], "audio/pcm; rate=24000; channels=1");
    assert.ok(res.getBody().length > 0);
  } finally {
    globalThis.fetch = original;
  }
});

test("speakWithDeepgram is unavailable when hosted voice gate is off", async () => {
  const original = globalThis.fetch;
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls += 1;
    throw new Error("fetch should not run");
  };
  try {
    await assert.rejects(
      () =>
        speakWithDeepgram(
          speechRequest({ text: "Hi" }),
          mockSpeechRes(),
          { PIP_HOSTED_VOICE: undefined, DEEPGRAM_API_KEY: "x" },
        ),
      (error) => error.status === 503 && error.message === HOSTED_VOICE_UNAVAILABLE,
    );
    assert.equal(fetchCalls, 0);
  } finally {
    globalThis.fetch = original;
  }
});