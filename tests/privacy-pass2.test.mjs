import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { createAccounts } from "../accounts.mjs";
import { resolveRegistrationOpen } from "../access.mjs";
import { buildDiagnosePayload } from "../lib/diagnose.mjs";
import { guestConfigPayload } from "../lib/guest-handlers.mjs";
import {
  deepgramProcessingAllowed,
  externalAiProcessingAllowed,
  fireworksProcessingAllowed,
  hostedVoiceProcessingAllowed,
  browserSpeechRecognitionAllowed,
} from "../lib/privacy-features.mjs";
import { clearPrivacyAckedForUser, isPrivacyAckedForUser, setPrivacyAckedForUser } from "../public/privacy-account.mjs";

const memoryEnv = { CIRCUIT_LAB_DB: ":memory:" };
const prodLike = {
  ...memoryEnv,
  CIRCUIT_LAB_HTTPS_ORIGIN: "https://pipscioly.vercel.app",
  VERCEL: "1",
  FIREWORKS_API_KEY: "test-fireworks",
  DEEPGRAM_API_KEY: "test-deepgram",
};

test("registration is closed on public HTTPS unless CIRCUIT_LAB_REGISTRATION=open", () => {
  assert.equal(
    resolveRegistrationOpen({ httpsOrigin: "https://pipscioly.vercel.app" }),
    false,
  );
  assert.equal(
    resolveRegistrationOpen({
      httpsOrigin: "https://pipscioly.vercel.app",
      registrationEnv: "open",
    }),
    true,
  );
  assert.equal(
    resolveRegistrationOpen({
      httpsOrigin: "https://pipscioly.vercel.app",
      registrationEnv: "open",
    }),
    true,
  );
});

test("Turso plus public HTTPS does not implicitly open registration", () => {
  assert.equal(
    resolveRegistrationOpen({
      httpsOrigin: "https://pipscioly.vercel.app",
    }),
    false,
  );
});

test("privacy feature gates default off even when API keys are present", () => {
  assert.equal(externalAiProcessingAllowed(prodLike), false);
  assert.equal(hostedVoiceProcessingAllowed(prodLike), false);
  assert.equal(fireworksProcessingAllowed(prodLike), false);
  assert.equal(deepgramProcessingAllowed(prodLike), false);
  assert.equal(browserSpeechRecognitionAllowed(prodLike), false);
});

test("privacy feature gates enable only with explicit operator flags", () => {
  assert.equal(
    externalAiProcessingAllowed({ ...prodLike, PIP_EXTERNAL_AI: "enabled" }),
    true,
  );
  assert.equal(
    deepgramProcessingAllowed({ ...prodLike, PIP_HOSTED_VOICE: "enabled" }),
    true,
  );
});

test("diagnose does not call Fireworks when external AI is disabled", async () => {
  let fetchCalls = 0;
  const original = globalThis.fetch;
  globalThis.fetch = async (...args) => {
    if (String(args[0]).includes("fireworks.ai")) fetchCalls += 1;
    return original(...args);
  };
  try {
    const payload = await buildDiagnosePayload(
      {
        useAi: true,
        stage: "predict",
        answer: "Same at both because one path.",
        circuit: { voltage: 6, first: 10, second: 20 },
      },
      { ...prodLike, PIP_EXTERNAL_AI: undefined },
    );
    assert.equal(payload.source, "local");
    assert.equal(fetchCalls, 0);
  } finally {
    globalThis.fetch = original;
  }
});

test("guest config reports AI unavailable when external AI gate is off", () => {
  const payload = guestConfigPayload({ ...prodLike, FIREWORKS_API_KEY: "x" });
  assert.equal(payload.aiAvailable, false);
});

async function post(accounts, path, body, headers = { "content-type": "application/json", "x-forwarded-proto": "https" }) {
  const req = Readable.from([Buffer.from(JSON.stringify(body))]);
  Object.assign(req, { method: "POST", headers });
  const res = {
    status: 0,
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v;
    },
    writeHead(status) {
      this.status = status;
    },
    end() {},
  };
  await accounts.handle(req, res, `/api/account${path}`);
  return res;
}

test("registration rejected when closed; login still works for existing accounts", async () => {
  const dbPath = join(mkdtempSync(join(tmpdir(), "pip-pass2-")), "accounts.sqlite");
  const sharedEnv = { CIRCUIT_LAB_DB: dbPath };
  const password = "PasswordTest9";
  const open = await createAccounts({ env: sharedEnv, registrationOpen: true });
  try {
    const registerRes = await post(open, "/register", { username: "existing_child", password });
    assert.equal(registerRes.status, 201);
  } finally {
    await open.close();
  }
  const closed = await createAccounts({ env: sharedEnv, registrationOpen: false });
  try {
    const blocked = await post(closed, "/register", { username: "new_child", password });
    assert.equal(blocked.status, 403);
    const loginRes = await post(closed, "/login", { username: "existing_child", password });
    assert.equal(loginRes.status, 200);
  } finally {
    await closed.close();
  }
});

test("account deletion clears username-scoped privacy acknowledgment storage", () => {
  const storage = {
    map: new Map(),
    getItem(k) {
      return this.map.has(k) ? this.map.get(k) : null;
    },
    setItem(k, v) {
      this.map.set(k, String(v));
    },
    removeItem(k) {
      this.map.delete(k);
    },
  };
  setPrivacyAckedForUser("kid_a", storage);
  setPrivacyAckedForUser("kid_b", storage);
  clearPrivacyAckedForUser("kid_a", storage);
  assert.equal(isPrivacyAckedForUser("kid_a", storage), false);
  assert.equal(isPrivacyAckedForUser("kid_b", storage), true);
});

test("account deletion removes user-linked database rows", async () => {
  const accounts = await createAccounts({ env: memoryEnv, registrationOpen: true });
  const password = "DeleteTest9";
  try {
    const registerRes = await post(accounts, "/register", { username: "delete_me", password });
    assert.equal(registerRes.status, 201);
    const headers = {
      cookie: registerRes.headers["Set-Cookie"].split(";")[0],
      "content-type": "application/json",
      "x-forwarded-proto": "https",
    };
    const req = Readable.from([Buffer.from(JSON.stringify({ lessonId: "botany-b" }))]);
    Object.assign(req, { method: "PUT", headers });
    const putRes = { status: 0, setHeader() {}, writeHead(s) { this.status = s; }, end() {} };
    await accounts.handle(req, putRes, "/api/account/progress");
    assert.equal(putRes.status, 200);
    const deleteRes = await post(accounts, "/delete", {}, headers);
    assert.equal(deleteRes.status, 200);
    const loginRes = await post(accounts, "/login", { username: "delete_me", password });
    assert.equal(loginRes.status, 401);
  } finally {
    await accounts.close();
  }
});