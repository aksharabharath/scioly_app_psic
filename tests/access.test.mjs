import test from 'node:test';
import assert from 'node:assert/strict';
import {accessPolicy, resolveRegistrationOpen, resolveRegistrationPolicy} from '../access.mjs';
import {createAccounts} from '../accounts.mjs';
import {Readable} from 'node:stream';

test('registration defaults: local open, public demo closed, env overrides', () => {
  assert.equal(resolveRegistrationOpen({}), true);
  assert.equal(resolveRegistrationOpen({httpsOrigin: undefined}), true);
  assert.equal(resolveRegistrationOpen({httpsOrigin: 'https://demo.trycloudflare.com'}), false);
  assert.equal(resolveRegistrationOpen({
    httpsOrigin: 'https://demo.trycloudflare.com',
    accountsEnabled: true,
  }), false);
  assert.equal(resolveRegistrationOpen({
    httpsOrigin: 'https://pipscioly.vercel.app',
    registrationEnv: undefined,
  }), false);
  assert.equal(resolveRegistrationOpen({
    httpsOrigin: 'https://demo.trycloudflare.com',
    registrationEnv: 'open',
  }), true);
  assert.equal(resolveRegistrationOpen({registrationEnv: 'closed'}), false);
  assert.equal(resolveRegistrationOpen({
    httpsOrigin: 'https://demo.trycloudflare.com',
    registrationEnv: 'closed',
  }), false);
  assert.equal(resolveRegistrationOpen({httpsOrigin: 'https://computer.tailnet.ts.net'}), true);
  assert.equal(
    resolveRegistrationPolicy({
      httpsOrigin: 'https://pipscioly.vercel.app',
      registrationEnv: 'allowlist',
      allowlistEnv: 'pilot_01',
    }).mode,
    'allowlist',
  );
  assert.equal(
    resolveRegistrationPolicy({
      httpsOrigin: 'https://pipscioly.vercel.app',
      registrationEnv: 'allowlist',
      allowlistEnv: '',
    }).registrationOpen,
    false,
  );
});

test('public demo separates login and per-user provider budgets', () => {
  const policy = accessPolicy('https://demo.trycloudflare.com');
  assert.equal(policy.publicDemo, true);
  assert.equal(accessPolicy('https://computer.tailnet.ts.net').publicDemo, false);
  assert.equal(accessPolicy().publicDemo, false);
  const req = {headers:{}, socket:{remoteAddress:'127.0.0.1'}};
  for (let i = 0; i < 8; i++) assert.ok(policy.allowLogin(req));
  assert.equal(policy.allowLogin(req), false);
  for (let i = 0; i < 60; i++) assert.ok(policy.allowProvider(1));
  assert.equal(policy.allowProvider(1), false);
  assert.ok(policy.allowProvider(2));
});

test('guest diagnose rate limits are separate from guest coach', () => {
  const policy = accessPolicy();
  const req = {headers:{}, socket:{remoteAddress:'10.0.0.1'}};
  for (let i = 0; i < 30; i++) assert.ok(policy.allowGuestDiagnose(req));
  assert.equal(policy.allowGuestDiagnose(req), false);
  const other = {headers:{}, socket:{remoteAddress:'10.0.0.2'}};
  assert.ok(policy.allowGuestDiagnose(other));
});

test('private registration and session lifecycle, public registration closed', async () => {
  for (const registrationOpen of [false,true]) {
    const accounts = await createAccounts({ env: { CIRCUIT_LAB_DB: ':memory:' }, registrationOpen });
    try {
      const headers = {'content-type':'application/json','x-forwarded-proto':'https'};
      async function post(path, body) {
        const req = Readable.from([Buffer.from(JSON.stringify(body))]);
        Object.assign(req,{method:'POST',headers});
        const res = {setHeader(k,v){this[k]=v}, writeHead(status){this.status=status}, end(){}};
        await accounts.handle(req,res,'/api/account/'+path);
        return res;
      }
      const result = await post('register',{username:'demo',password:crypto.randomUUID()});
      assert.equal(result.status,registrationOpen ? 201 : 403);
      if (!registrationOpen) continue;
      assert.match(result['Set-Cookie'],/HttpOnly.*SameSite=Strict.*Secure/);
      headers.cookie = result['Set-Cookie'].split(';')[0];
      assert.ok(await accounts.signedInUserId({headers}));
      await post('logout',{});
      assert.equal(await accounts.signedInUserId({headers}),undefined);
    } finally { await accounts.close(); }
  }
});
