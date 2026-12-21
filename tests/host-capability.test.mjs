import test from 'node:test';
import assert from 'node:assert/strict';
import {
  probeAccountApi,
  signedOutAccountForGuestOnlyHost,
  isGuestOnlyProbe,
} from '../public/host-capability.mjs';

test('404 on /api/account means guest-only host (not a network failure)', async () => {
  const result = await probeAccountApi(async () => new Response('NOT_FOUND', { status: 404 }));
  assert.equal(result.kind, 'guest-only');
  assert.ok(isGuestOnlyProbe(result));
});

test('200 JSON enables full accounts bootstrap', async () => {
  const payload = { username: null, progress: null, registrationOpen: true };
  const result = await probeAccountApi(async () => Response.json(payload, { status: 200 }));
  assert.equal(result.kind, 'accounts');
  assert.deepEqual(result.account, payload);
});

test('5xx responses are unavailable, not guest-only', async () => {
  const result = await probeAccountApi(async () => Response.json(
    { error: 'Database down' },
    { status: 503 },
  ));
  assert.equal(result.kind, 'unavailable');
  assert.match(result.message, /Database down|503/);
});

test('network throw is unavailable', async () => {
  const result = await probeAccountApi(async () => {
    throw new TypeError('Failed to fetch');
  });
  assert.equal(result.kind, 'unavailable');
});

test('guest-only signed-out payload matches account.js expectations', () => {
  const account = signedOutAccountForGuestOnlyHost();
  assert.equal(account.username, null);
  assert.equal(account.registrationOpen, false);
});