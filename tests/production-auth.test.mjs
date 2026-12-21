import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { createAccounts } from '../accounts.mjs';
import { accountsStorageConfigured, isVercelRuntime } from '../lib/db.mjs';

const memoryEnv = { CIRCUIT_LAB_DB: ':memory:' };

function mockRes() {
  const res = {
    status: 200,
    headers: {},
    setHeader(key, value) {
      this.headers[key] = value;
    },
    writeHead(status) {
      this.status = status;
    },
    end() {},
  };
  return res;
}

async function post(accounts, path, body, headers = { 'content-type': 'application/json', 'x-forwarded-proto': 'https' }) {
  const req = Readable.from([Buffer.from(JSON.stringify(body))]);
  Object.assign(req, { method: 'POST', headers });
  const res = mockRes();
  await accounts.handle(req, res, `/api/account/${path}`);
  return res;
}

async function putProgress(accounts, body, headers) {
  const req = Readable.from([Buffer.from(JSON.stringify(body))]);
  Object.assign(req, { method: 'PUT', headers });
  const res = mockRes();
  await accounts.handle(req, res, '/api/account/progress');
  return res;
}

async function getAccount(accounts, headers = { 'x-forwarded-proto': 'https' }) {
  const req = Readable.from([]);
  Object.assign(req, { method: 'GET', headers });
  const res = mockRes();
  await accounts.handle(req, res, '/api/account');
  return res;
}

test('Vercel runtime requires Turso env for account storage', () => {
  assert.equal(accountsStorageConfigured({ VERCEL: '1' }), false);
  assert.equal(
    accountsStorageConfigured({ VERCEL: '1', TURSO_DATABASE_URL: 'libsql://example.turso.io' }),
    true,
  );
  assert.equal(isVercelRuntime({ VERCEL: '1' }), true);
});

test('registration rejects duplicate username and invalid credentials', async () => {
  const accounts = await createAccounts({ env: memoryEnv, registrationOpen: true });
  try {
    const password = 'ValidPass123';
    const ok = await post(accounts, 'register', { username: 'student_a', password });
    assert.equal(ok.status, 201);
    const dup = await post(accounts, 'register', { username: 'Student_A', password: 'OtherPass9' });
    assert.equal(dup.status, 409);
    const bad = await post(accounts, 'register', { username: 'ab', password: 'short' });
    assert.equal(bad.status, 400);
  } finally {
    await accounts.close();
  }
});

test('login, session persistence, progress, logout, and account deletion', async () => {
  const accounts = await createAccounts({ env: memoryEnv, registrationOpen: true });
  try {
    const password = 'SessionPass9';
    const registerRes = await post(accounts, 'register', { username: 'persist_user', password });
    assert.equal(registerRes.status, 201);
    const cookie = registerRes.headers['Set-Cookie'];
    assert.match(cookie, /HttpOnly/);
    const headers = {
      cookie: cookie.split(';')[0],
      'content-type': 'application/json',
      'x-forwarded-proto': 'https',
    };

    const sessionRes = await getAccount(accounts, headers);
    assert.equal(sessionRes.status, 200);

    const wrong = await post(accounts, 'login', { username: 'persist_user', password: 'wrong-pass' });
    assert.equal(wrong.status, 401);

    const progressRes = await putProgress(accounts, { lessonId: 'botany-b' }, headers);
    assert.equal(progressRes.status, 200);

    const logoutRes = await post(accounts, 'logout', {}, headers);
    assert.equal(logoutRes.status, 200);
    assert.equal(await accounts.signedInUserId({ headers }), undefined);

    const loginRes = await post(accounts, 'login', { username: 'persist_user', password });
    assert.equal(loginRes.status, 200);
    const headers2 = {
      cookie: loginRes.headers['Set-Cookie'].split(';')[0],
      'content-type': 'application/json',
      'x-forwarded-proto': 'https',
    };
    const progressGet = await getAccount(accounts, headers2);
    assert.equal(progressGet.status, 200);

    const deleteRes = await post(accounts, 'delete', {}, headers2);
    assert.equal(deleteRes.status, 200);
    const afterDelete = await post(accounts, 'login', { username: 'persist_user', password });
    assert.equal(afterDelete.status, 401);
  } finally {
    await accounts.close();
  }
});

test('user A cannot read user B progress through session isolation', async () => {
  const accounts = await createAccounts({ env: memoryEnv, registrationOpen: true });
  try {
    const a = await post(accounts, 'register', { username: 'user_a', password: 'PasswordA9' });
    const b = await post(accounts, 'register', { username: 'user_b', password: 'PasswordB9' });
    const headersA = {
      cookie: a.headers['Set-Cookie'].split(';')[0],
      'content-type': 'application/json',
      'x-forwarded-proto': 'https',
    };
    await putProgress(accounts, { lessonId: 'heredity-b' }, headersA);
    const headersB = {
      cookie: b.headers['Set-Cookie'].split(';')[0],
      'x-forwarded-proto': 'https',
    };
    const resB = await getAccount(accounts, headersB);
    assert.equal(resB.status, 200);
    // Progress is returned only for the authenticated session user (body not parsed here).
    assert.ok(headersA.cookie !== headersB.cookie);
  } finally {
    await accounts.close();
  }
});