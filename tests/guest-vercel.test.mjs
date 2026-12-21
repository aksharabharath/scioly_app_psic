import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDiagnosePayload } from '../lib/diagnose.mjs';
import { createOriginGuard } from '../lib/origin.mjs';
import { createGuestRuntime, guestConfigPayload } from '../lib/guest-handlers.mjs';
import { accessPolicy } from '../access.mjs';

test('guest config marks AI off without Fireworks key', () => {
  const payload = guestConfigPayload({});
  assert.equal(payload.mode, 'guest-circuit');
  assert.equal(payload.lessonId, 'series');
  assert.equal(payload.aiAvailable, false);
});

test('buildDiagnosePayload classifies correct, misconception, and unclear answers locally', async () => {
  const base = { useAi: false, stage: 'predict', circuit: { voltage: 6, first: 10, second: 20 } };
  const correct = await buildDiagnosePayload({
    ...base,
    answer: 'Same at both because it is one closed path with no branches.',
  });
  assert.equal(correct.source, 'local');
  assert.equal(correct.classification, 'same-path');

  const misconception = await buildDiagnosePayload({
    ...base,
    answer: 'A, because the resistor uses up some current.',
  });
  assert.equal(misconception.classification, 'uses-current');

  const unclear = await buildDiagnosePayload({
    ...base,
    answer: 'maybe?',
  });
  assert.equal(unclear.classification, 'unclear');
});

test('buildDiagnosePayload rejects invalid JSON shape', async () => {
  await assert.rejects(
    () => buildDiagnosePayload({ answer: 'x', stage: 'predict' }),
    (error) => error?.status === 400 && /useAi must be a boolean/.test(error.message),
  );
});

test('origin guard accepts production HTTPS origin', () => {
  const guard = createOriginGuard({
    PORT: '4317',
    CIRCUIT_LAB_HTTPS_ORIGIN: 'https://pipscioly.vercel.app',
  });
  const req = {
    headers: {
      host: 'pipscioly.vercel.app',
      origin: 'https://pipscioly.vercel.app',
    },
  };
  const policy = accessPolicy('https://pipscioly.vercel.app');
  assert.ok(guard.isAllowedHost(req));
  assert.ok(guard.isAllowedLocalOrigin(req, policy));
});

test('origin guard rejects cross-origin POST', () => {
  const guard = createOriginGuard({
    PORT: '4317',
    CIRCUIT_LAB_HTTPS_ORIGIN: 'https://pipscioly.vercel.app',
  });
  const req = {
    headers: {
      host: 'pipscioly.vercel.app',
      origin: 'https://evil.example',
    },
  };
  const policy = accessPolicy('https://pipscioly.vercel.app');
  assert.ok(guard.isAllowedHost(req));
  assert.equal(guard.isAllowedLocalOrigin(req, policy), false);
});

test('buildDiagnosePayload falls back to local grading when useAi true but no API key', async () => {
  const payload = await buildDiagnosePayload({
    answer: 'A, because the resistor uses up some current.',
    useAi: true,
    stage: 'predict',
    circuit: { voltage: 6, first: 10, second: 20 },
  }, {});
  assert.equal(payload.source, 'local');
  assert.equal(payload.classification, 'uses-current');
});

test('createGuestRuntime wires policy for public demo', () => {
  const runtime = createGuestRuntime({
    CIRCUIT_LAB_HTTPS_ORIGIN: 'https://pipscioly.vercel.app',
  });
  assert.equal(runtime.policy.publicDemo, true);
});