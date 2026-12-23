import test from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import {
  MAX_REGISTRATION_ALLOWLIST_SIZE,
  parseRegistrationAllowlist,
  resolveRegistrationPolicy,
} from "../access.mjs";
import { createAccounts } from "../accounts.mjs";

test("allowlist policy requires valid env list; invalid fails closed", () => {
  const base = {
    httpsOrigin: "https://pipscioly.vercel.app",
    registrationEnv: "allowlist",
  };
  assert.equal(
    resolveRegistrationPolicy({ ...base, allowlistEnv: "" }).registrationOpen,
    false,
  );
  assert.equal(resolveRegistrationPolicy({ ...base, allowlistEnv: "" }).mode, "closed");
  assert.equal(resolveRegistrationPolicy({ ...base, allowlistEnv: "ab" }).mode, "closed");
  assert.equal(resolveRegistrationPolicy({ ...base, allowlistEnv: "!!!" }).mode, "closed");
  const oversize = Array.from({ length: MAX_REGISTRATION_ALLOWLIST_SIZE + 1 }, (_, i) => `u${i}`)
    .join(",");
  assert.equal(resolveRegistrationPolicy({ ...base, allowlistEnv: oversize }).mode, "closed");
});

test("valid allowlist enables registrationOpen with allowlist mode", () => {
  const policy = resolveRegistrationPolicy({
    httpsOrigin: "https://pipscioly.vercel.app",
    registrationEnv: "allowlist",
    allowlistEnv: "pilot_a,Pilot_B",
  });
  assert.equal(policy.mode, "allowlist");
  assert.equal(policy.registrationOpen, true);
  assert.ok(policy.allowlist?.has("pilot_a"));
  assert.ok(policy.allowlist?.has("pilot_b"));
});

test("parseRegistrationAllowlist normalizes case", () => {
  const set = parseRegistrationAllowlist("Team_01,TEAM_02");
  assert.ok(set?.has("team_01"));
  assert.ok(set?.has("team_02"));
});

test("closed mode on public HTTPS remains closed", () => {
  const policy = resolveRegistrationPolicy({
    httpsOrigin: "https://pipscioly.vercel.app",
    registrationEnv: "closed",
  });
  assert.equal(policy.mode, "closed");
  assert.equal(policy.registrationOpen, false);
});

test("open mode on public HTTPS allows registration", () => {
  const policy = resolveRegistrationPolicy({
    httpsOrigin: "https://pipscioly.vercel.app",
    registrationEnv: "open",
  });
  assert.equal(policy.mode, "open");
  assert.equal(policy.registrationOpen, true);
});

async function postRegister(accounts, username, password) {
  const req = Readable.from([
    Buffer.from(JSON.stringify({ username, password })),
  ]);
  Object.assign(req, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-proto": "https" },
  });
  const res = {
    status: 0,
    json: null,
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v;
    },
    writeHead(status) {
      this.status = status;
    },
    end(body) {
      if (body) this.json = JSON.parse(body);
    },
  };
  await accounts.handle(req, res, "/api/account/register");
  return res;
}

test("allowlisted username registers; unlisted is rejected", async () => {
  const allowlist = new Set(["pilot_one", "pilot_two"]);
  const accounts = await createAccounts({
    env: { CIRCUIT_LAB_DB: ":memory:" },
    registrationOpen: true,
    registrationMode: "allowlist",
    registrationAllowlist: allowlist,
  });
  try {
    const ok = await postRegister(accounts, "Pilot_One", "PasswordTest9");
    assert.equal(ok.status, 201);

    const blocked = await postRegister(accounts, "random_user", "PasswordTest9");
    assert.equal(blocked.status, 403);
    assert.match(String(blocked.json?.error ?? ""), /coach-assigned/i);
  } finally {
    await accounts.close();
  }
});

test("GET /api/account exposes registrationMode without allowlist contents", async () => {
  const accounts = await createAccounts({
    env: { CIRCUIT_LAB_DB: ":memory:" },
    registrationOpen: true,
    registrationMode: "allowlist",
    registrationAllowlist: new Set(["pilot_a"]),
  });
  try {
    const req = { method: "GET", headers: {} };
    const res = {
      status: 0,
      body: null,
      setHeader() {},
      writeHead(status) {
        this.status = status;
      },
      end(payload) {
        this.body = JSON.parse(payload);
      },
    };
    await accounts.handle(req, res, "/api/account");
    assert.equal(res.status, 200);
    assert.equal(res.body.registrationMode, "allowlist");
    assert.equal(res.body.registrationOpen, true);
    assert.equal(res.body.registrationAllowlist, undefined);
  } finally {
    await accounts.close();
  }
});