import test from 'node:test';
import assert from 'node:assert/strict';
import { publicCatalogIntro } from '../public/guest-copy.mjs';
import { probeAccountApi } from '../public/host-capability.mjs';

test('guest-only catalog intro mentions preview host limits', () => {
  const intro = publicCatalogIntro(true);
  assert.match(intro, /preview host/i);
  assert.match(intro, /Series Circuits/i);
  assert.doesNotMatch(publicCatalogIntro(false), /preview host/i);
});

test('401 from account API is unavailable, not guest-only', async () => {
  const result = await probeAccountApi(async () => Response.json(
    { error: 'Invalid username or password.' },
    { status: 401 },
  ));
  assert.equal(result.kind, 'unavailable');
});