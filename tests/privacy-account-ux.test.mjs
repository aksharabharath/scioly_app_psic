import "./helpers/privacy-test-storage-setup.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { createPrivacyGate } from "../public/privacy-gate.mjs";
import {
  clearPrivacyAckedForUser,
  isPrivacyAckedForUser,
  setPrivacyAckedForUser,
} from "../public/privacy-account.mjs";
import {
  hasPrivacyAcknowledgement,
  resetPrivacyAcknowledgement,
  syncPrivacyAckForAccount,
} from "../public/privacy.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function mockStorage() {
  /** @type {Map<string, string>} */
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

test("account privacy acknowledgement persists per username in storage", () => {
  const storage = mockStorage();
  setPrivacyAckedForUser("Student_A", storage);
  assert.equal(isPrivacyAckedForUser("student_a", storage), true);
  assert.equal(isPrivacyAckedForUser("other_user", storage), false);
  clearPrivacyAckedForUser("Student_A", storage);
  assert.equal(isPrivacyAckedForUser("student_a", storage), false);
});

test("restored gate acknowledgement matches persisted account storage", () => {
  const gate = createPrivacyGate();
  const storage = mockStorage();
  setPrivacyAckedForUser("coach_demo", storage);
  if (isPrivacyAckedForUser("coach_demo", storage)) gate.complete(true);
  assert.equal(gate.isAcknowledged(), true);
  const next = gate.requestGated();
  assert.equal(next.shouldOpenDialog, false);
});

test("register sync persists in-memory acknowledgment to local storage", async () => {
  const privacySource = await readFile(join(root, "public/privacy.js"), "utf8");
  assert.match(privacySource, /if \(isPrivacyAckedForUser\(username\)\)/);
  assert.match(privacySource, /if \(gate\.isAcknowledged\(\)\) setPrivacyAckedForUser\(username\)/);
  assert.match(privacySource, /if \(activeAccountUsername\) setPrivacyAckedForUser\(activeAccountUsername\)/);
});

test("existing account acknowledgment is restored after sign-in sync", () => {
  globalThis.localStorage.clear();
  resetPrivacyAcknowledgement();
  setPrivacyAckedForUser("returning_user");
  syncPrivacyAckForAccount("returning_user");
  assert.equal(hasPrivacyAcknowledgement(), true);
  const gated = createPrivacyGate();
  gated.complete(true);
  assert.equal(gated.requestGated().shouldOpenDialog, false);
});

test("multiple lesson opens do not require modal when storage is set", () => {
  globalThis.localStorage.clear();
  resetPrivacyAcknowledgement();
  setPrivacyAckedForUser("lesson_user");
  syncPrivacyAckForAccount("lesson_user");
  assert.equal(hasPrivacyAcknowledgement(), true);
  syncPrivacyAckForAccount("lesson_user");
  assert.equal(hasPrivacyAcknowledgement(), true);
  syncPrivacyAckForAccount("lesson_user");
  assert.equal(hasPrivacyAcknowledgement(), true);
});

test("simulated refresh re-syncs acknowledgment from local storage", () => {
  globalThis.localStorage.clear();
  setPrivacyAckedForUser("refresh_user");
  resetPrivacyAcknowledgement();
  assert.equal(hasPrivacyAcknowledgement(), false);
  syncPrivacyAckForAccount("refresh_user");
  assert.equal(hasPrivacyAcknowledgement(), true);
});

test("sign-out and sign-in restore same account acknowledgment", () => {
  globalThis.localStorage.clear();
  resetPrivacyAcknowledgement();
  setPrivacyAckedForUser("same_user");
  syncPrivacyAckForAccount("same_user");
  assert.equal(hasPrivacyAcknowledgement(), true);
  resetPrivacyAcknowledgement();
  assert.equal(hasPrivacyAcknowledgement(), false);
  syncPrivacyAckForAccount("same_user");
  assert.equal(hasPrivacyAcknowledgement(), true);
});

test("switching accounts requires separate acknowledgment storage", () => {
  globalThis.localStorage.clear();
  resetPrivacyAcknowledgement();
  setPrivacyAckedForUser("user_a");
  setPrivacyAckedForUser("user_b");
  syncPrivacyAckForAccount("user_a");
  assert.equal(hasPrivacyAcknowledgement(), true);
  resetPrivacyAcknowledgement();
  syncPrivacyAckForAccount("user_b");
  assert.equal(hasPrivacyAcknowledgement(), true);
  resetPrivacyAcknowledgement();
  syncPrivacyAckForAccount("user_c");
  assert.equal(hasPrivacyAcknowledgement(), false);
});

test("login submit clears stale in-memory gate before restore", async () => {
  const accountSource = await readFile(join(root, "public/account.js"), "utf8");
  assert.match(accountSource, /if \(!creating\) resetPrivacyAcknowledgement\(\)/);
});

test("app syncs privacy on every account update with a username", async () => {
  const appSource = await readFile(join(root, "public/app.js"), "utf8");
  const accountBlock = appSource.slice(appSource.indexOf("setupAccount(({username"));
  assert.match(accountBlock, /if \(username\) syncPrivacyAckForAccount\(username\)/);
  assert.match(accountBlock, /if \(signingOut \|\| switchingUser\) resetPrivacyAcknowledgement/);
});

test("signed-in dashboard shows welcome heading with username", async () => {
  const dashboardSource = await readFile(join(root, "public/dashboard.js"), "utf8");
  assert.match(dashboardSource, /Welcome back, \$\{username\}!/);
  assert.match(dashboardSource, /if \(username\) children\.push\(signedInWelcome\(username\)\)/);
});

test("guest notice remains tab-scoped separate from account storage", async () => {
  const guestSource = await readFile(join(root, "public/guest-demo.mjs"), "utf8");
  assert.match(guestSource, /sessionStorage/);
  assert.doesNotMatch(guestSource, /privacyAck/);
});