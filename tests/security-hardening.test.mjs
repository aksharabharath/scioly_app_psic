import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { Readable } from "node:stream";
import { createAccounts } from "../accounts.mjs";
import { cleanDisplayText } from "../lib/diagnose.mjs";
import { coachPracticeFromBody } from "../lib/coach-handlers.mjs";
import { buildDiagnosePayload } from "../lib/diagnose.mjs";
import { signedInProviderNotice } from "../public/provider-notice.mjs";
import { transcribe } from "../transcribe.mjs";
import { HOSTED_VOICE_UNAVAILABLE } from "../lib/privacy-features.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const memoryEnv = { CIRCUIT_LAB_DB: ":memory:" };
const prodLike = {
  ...memoryEnv,
  CIRCUIT_LAB_HTTPS_ORIGIN: "https://pipscioly.vercel.app",
  FIREWORKS_API_KEY: "test-fireworks",
  DEEPGRAM_API_KEY: "test-deepgram",
};

function mockRes() {
  let body = "";
  const res = {
    status: 200,
    headers: {},
    setHeader(key, value) {
      this.headers[key] = value;
    },
    writeHead(status) {
      this.status = status;
    },
    end(chunk) {
      if (chunk) body += String(chunk);
    },
    json() {
      return body ? JSON.parse(body) : null;
    },
  };
  return res;
}

async function post(accounts, path, body, headers = {}) {
  const req = Readable.from([Buffer.from(JSON.stringify(body ?? {}))]);
  Object.assign(req, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-proto": "https",
      ...headers,
    },
  });
  const res = mockRes();
  await accounts.handle(req, res, `/api/account/${path}`);
  return res;
}

async function putProgress(accounts, body, headers) {
  const req = Readable.from([Buffer.from(JSON.stringify(body))]);
  Object.assign(req, { method: "PUT", headers: { "content-type": "application/json", ...headers } });
  const res = mockRes();
  await accounts.handle(req, res, "/api/account/progress");
  return res;
}

async function getAccount(accounts, headers) {
  const req = Readable.from([]);
  Object.assign(req, { method: "GET", headers: { "x-forwarded-proto": "https", ...headers } });
  const res = mockRes();
  await accounts.handle(req, res, "/api/account");
  return res;
}

test("account JSON never includes password material", async () => {
  const accounts = await createAccounts({ env: memoryEnv, registrationOpen: true });
  try {
    const password = "SecretPass9";
    const registerRes = await post(accounts, "register", { username: "safe_user", password });
    const payload = registerRes.json();
    assert.equal(registerRes.status, 201);
    assert.deepEqual(Object.keys(payload).sort(), ["progress", "username"]);
    assert.equal(payload.username, "safe_user");
    const blob = JSON.stringify(payload);
    assert.doesNotMatch(blob, /SecretPass9/);
    assert.doesNotMatch(blob, /password_hash|salt/i);
  } finally {
    await accounts.close();
  }
});

test("expired sessions are rejected server-side", async () => {
  const accounts = await createAccounts({ env: memoryEnv, registrationOpen: true, sessionTtlMs: -1 });
  try {
    const registerRes = await post(accounts, "register", {
      username: "expire_user",
      password: "ExpirePass9",
    });
    assert.equal(registerRes.status, 201);
    const cookie = registerRes.headers["Set-Cookie"].split(";")[0];
    const sessionRes = await getAccount(accounts, { cookie });
    assert.equal(sessionRes.status, 200);
    assert.equal(sessionRes.json().username, null);
  } finally {
    await accounts.close();
  }
});

test("logout invalidates session cookie for progress updates", async () => {
  const accounts = await createAccounts({ env: memoryEnv, registrationOpen: true });
  try {
    const registerRes = await post(accounts, "register", { username: "logout_user", password: "LogoutPass9" });
    const cookie = registerRes.headers["Set-Cookie"].split(";")[0];
    const headers = { cookie, "content-type": "application/json", "x-forwarded-proto": "https" };
    const logoutRes = await post(accounts, "logout", {}, headers);
    assert.equal(logoutRes.status, 200);
    const progressRes = await putProgress(accounts, { lessonId: "botany-b" }, headers);
    assert.equal(progressRes.status, 401);
  } finally {
    await accounts.close();
  }
});

test("progress updates cannot target another user via extra body fields", async () => {
  const accounts = await createAccounts({ env: memoryEnv, registrationOpen: true });
  try {
    const a = await post(accounts, "register", { username: "progress_a", password: "PasswordA9" });
    const b = await post(accounts, "register", { username: "progress_b", password: "PasswordB9" });
    const headersA = {
      cookie: a.headers["Set-Cookie"].split(";")[0],
      "content-type": "application/json",
      "x-forwarded-proto": "https",
    };
    const headersB = {
      cookie: b.headers["Set-Cookie"].split(";")[0],
      "content-type": "application/json",
      "x-forwarded-proto": "https",
    };
    await putProgress(accounts, { lessonId: "heredity-b", userId: 999, username: "progress_a" }, headersB);
    const accountA = getAccount(accounts, headersA);
    const accountB = getAccount(accounts, headersB);
    const [resA, resB] = await Promise.all([accountA, accountB]);
    assert.equal(resB.json().progress.completedLessons.length, 1);
    assert.equal(resB.json().progress.completedLessons[0], "heredity-b");
    assert.equal(resA.json().progress.completedLessons.length, 0);
  } finally {
    await accounts.close();
  }
});

test("oversized account JSON body is rejected", async () => {
  const accounts = await createAccounts({ env: memoryEnv, registrationOpen: true });
  try {
    const huge = JSON.stringify({ username: "big_user", password: "x".repeat(5000) });
    const req = Readable.from([Buffer.from(huge)]);
    Object.assign(req, {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-proto": "https" },
    });
    const res = mockRes();
    await accounts.handle(req, res, "/api/account/register");
    assert.equal(res.status, 413);
  } finally {
    await accounts.close();
  }
});

test("coach practice does not call Fireworks when external AI is disabled", async () => {
  let fetchCalls = 0;
  const original = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (String(url).includes("fireworks.ai")) fetchCalls += 1;
    throw new Error("fetch should not run");
  };
  try {
    const res = mockRes();
    await coachPracticeFromBody(
      {
        lessonId: "anatomy-and-physiology-b",
        round: "first",
        answer: "oxygen moves into blood",
        mode: "answer",
      },
      res,
      prodLike,
    );
    assert.equal(fetchCalls, 0);
    assert.equal(res.status, 200);
    const body = res.json();
    assert.equal(body.choice, null);
    assert.ok(body.hint);
  } finally {
    globalThis.fetch = original;
  }
});

test("diagnose strips HTML tags from presentation text", () => {
  const cleaned = cleanDisplayText('<script>alert(1)</script>Compare the meters', 200);
  assert.ok(cleaned);
  assert.doesNotMatch(cleaned, /<|>/);
  assert.match(cleaned, /Compare the meters/);
});

test("provider footer does not imply processing when all gates are off", () => {
  const notice = signedInProviderNotice({
    aiAvailable: false,
    transcriptionAvailable: false,
    ttsAvailable: false,
    browserSpeechRecognitionAvailable: false,
  });
  assert.doesNotMatch(notice, /Deepgram/i);
  assert.doesNotMatch(notice, /Fireworks/i);
});

test("vercel deployment configures security headers aligned with local server", async () => {
  const vercel = JSON.parse(await readFile(join(root, "vercel.json"), "utf8"));
  const headers = vercel.headers?.[0]?.headers ?? [];
  const map = Object.fromEntries(headers.map((h) => [h.key, h.value]));
  assert.equal(map["X-Frame-Options"], "DENY");
  assert.match(map["Content-Security-Policy"], /default-src 'self'/);
  assert.match(map["Content-Security-Policy"], /script-src 'self'/);
});

test("account route enforces same-origin guard for state-changing requests", async () => {
  const source = await readFile(join(root, "lib/account-route.mjs"), "utf8");
  assert.match(source, /isAllowedLocalOriginForAccount/);
  assert.match(source, /allowLogin/);
});

test("transcribe rejects audio when hosted voice gate is off", async () => {
  const req = Readable.from([Buffer.from("fake")]);
  Object.assign(req, {
    headers: { "content-type": "audio/webm", "content-length": "4" },
    resume() {},
  });
  const res = mockRes();
  await transcribe(req, res, "test-deepgram", prodLike);
  assert.equal(res.status, 503);
  assert.equal(res.json().error, HOSTED_VOICE_UNAVAILABLE);
});

test("basic learning path works with external AI disabled", async () => {
  const payload = await buildDiagnosePayload(
    {
      useAi: true,
      stage: "predict",
      answer: "Same current all around the loop.",
      circuit: { voltage: 6, first: 10, second: 20 },
    },
    prodLike,
  );
  assert.equal(payload.source, "local");
  assert.ok(payload.classification);
});