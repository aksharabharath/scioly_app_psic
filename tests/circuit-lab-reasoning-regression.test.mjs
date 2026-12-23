import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyLocally } from '../grading.mjs';
import { buildLocalPresentation } from '../lib/local-diagnose-feedback.mjs';

test('battery voltage mention without current consumption stays unclear unless path stated', () => {
  assert.equal(
    classifyLocally('predict', 'The battery is 6 volts so energy moves through the circuit.'),
    'unclear',
  );
});

test('energy at load does not auto-classify as uses-current without lower-current claim', () => {
  const reply = buildLocalPresentation(
    'predict',
    'The load converts electrical energy but the loop still has one path.',
    'unclear',
    1,
  )?.reply;
  assert.ok(reply);
  assert.doesNotMatch(reply, /less after the resistor/i);
});

test('guest demo lesson guard excludes signed-in switches lesson', async () => {
  const { isGuestCircuitLesson } = await import('../public/guest-demo.mjs');
  assert.ok(isGuestCircuitLesson('series'));
  assert.ok(!isGuestCircuitLesson('switches'));
});