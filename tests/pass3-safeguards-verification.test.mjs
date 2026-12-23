import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveRegistrationOpen } from "../access.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

async function readSource(rel) {
  return readFile(join(root, rel), "utf8");
}

test("Pass 2: public registration closed unless CIRCUIT_LAB_REGISTRATION=open or valid allowlist", () => {
  assert.equal(resolveRegistrationOpen({ httpsOrigin: "https://pipscioly.vercel.app" }), false);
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
      registrationEnv: "allowlist",
      allowlistEnv: "pilot_user",
    }),
    true,
  );
});

test("Pass 2+3: privacy feature gates present in server modules", async () => {
  const diagnose = await readSource("lib/diagnose.mjs");
  const coach = await readSource("lib/coach-handlers.mjs");
  const guest = await readSource("lib/guest-handlers.mjs");
  const api = await readSource("lib/authenticated-api.mjs");
  const voiceApi = await readSource("api/voice.mjs");
  assert.match(diagnose, /fireworksProcessingAllowed/);
  assert.match(coach, /fireworksProcessingAllowed/);
  assert.match(guest, /fireworksProcessingAllowed/);
  assert.match(api, /deepgramProcessingAllowed/);
  assert.match(api, /browserSpeechRecognitionAllowed/);
  assert.doesNotMatch(voiceApi, /deepgramProcessingAllowed/);
  assert.match(await readSource("lib/authenticated-api.mjs"), /handleApiTranscribe/);
});

test("Pass 2: account deletion uses database transaction", async () => {
  const accounts = await readSource("accounts.mjs");
  assert.match(accounts, /db\.transaction/);
  assert.match(accounts, /deleteUserSessions\.run/);
  assert.match(accounts, /deleteUserLessons\.run/);
  assert.match(accounts, /deleteUserProgress\.run/);
  assert.match(accounts, /deleteUser\.run/);
});

test("Pass 3: client voice module respects browser speech policy callback", async () => {
  const voice = await readSource("public/voice.js");
  const app = await readSource("public/app.js");
  assert.match(voice, /isBrowserRecognitionAllowed/);
  assert.match(voice, /recognitionEnabled/);
  assert.match(app, /browserSpeechRecognitionAvailable/);
  assert.match(app, /isBrowserRecognitionAllowed/);
});

test("Guest client does not call removed /api/guest/coach route", async () => {
  const app = await readSource("public/app.js");
  const server = await readSource("server.mjs");
  assert.doesNotMatch(app, /\/api\/guest\/coach/);
  assert.doesNotMatch(server, /\/api\/guest\/coach/);
});

test("Pass 3: privacy disclosures mention localStorage ack and gates", async () => {
  const html = await readSource("public/index.html");
  assert.match(html, /local storage/i);
  assert.match(html, /not<\/strong> verifiable parental consent/i);
  assert.match(html, /PIP_EXTERNAL_AI|external AI.*off/i);
});