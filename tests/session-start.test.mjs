import test from 'node:test';
import assert from 'node:assert/strict';
import {createSessionStartGate} from '../public/session-start-gate.mjs';

test('A: concurrent acquisition rejects a second attempt', () => {
  const gate = createSessionStartGate();
  const first = gate.tryAcquire();
  assert.equal(first.acquired, true);
  assert.equal(gate.isLocked(), true);
  const second = gate.tryAcquire();
  assert.equal(second.acquired, false);
  assert.equal(gate.isLocked(), true);
});

test('B: release after completion allows a subsequent acquisition', () => {
  const gate = createSessionStartGate();
  const first = gate.tryAcquire();
  assert.equal(first.acquired, true);
  assert.equal(gate.release(first.attemptId), true);
  assert.equal(gate.isLocked(), false);
  const second = gate.tryAcquire();
  assert.equal(second.acquired, true);
});

test('C: cancel via release invalidates the attempt token for ownership', () => {
  const gate = createSessionStartGate();
  const attempt = gate.tryAcquire();
  assert.equal(attempt.acquired, true);
  assert.equal(gate.release(attempt.attemptId), true);
  assert.equal(gate.isCurrent(attempt.attemptId, attempt.epoch), false);
  const next = gate.tryAcquire();
  assert.equal(next.acquired, true);
});

test('D: stale attempt cleanup cannot release a newer attempt lock', () => {
  const gate = createSessionStartGate();
  const a = gate.tryAcquire();
  assert.equal(a.acquired, true);
  assert.equal(gate.release(a.attemptId), true);

  const b = gate.tryAcquire();
  assert.equal(b.acquired, true);
  assert.equal(gate.release(a.attemptId), false);
  assert.equal(gate.isLocked(), true);

  const blocked = gate.tryAcquire();
  assert.equal(blocked.acquired, false);

  assert.equal(gate.release(b.attemptId), true);
  assert.equal(gate.isLocked(), false);
  const after = gate.tryAcquire();
  assert.equal(after.acquired, true);
});

test('D: reset invalidates epoch so stale attempts are not current', () => {
  const gate = createSessionStartGate();
  const a = gate.tryAcquire();
  gate.reset();
  assert.equal(gate.isCurrent(a.attemptId, a.epoch), false);
  assert.equal(gate.release(a.attemptId), false);
  const b = gate.tryAcquire();
  assert.equal(b.acquired, true);
  assert.equal(b.epoch, a.epoch + 1);
});

test('E: lock held while privacy acknowledgment is pending blocks new startups', async () => {
  const gate = createSessionStartGate();
  const privacy = createPrivacyAckSimulator();

  const first = gate.tryAcquire();
  assert.equal(first.acquired, true);
  const privacyWait = privacy.start();

  const second = gate.tryAcquire();
  assert.equal(second.acquired, false);

  privacy.decline();
  await privacyWait;
  assert.equal(gate.release(first.attemptId), true);
  assert.equal(gate.isLocked(), false);

  const third = gate.tryAcquire();
  assert.equal(third.acquired, true);
  gate.release(third.attemptId);
});

test('E: declining privacy releases startup lock after cleanup', async () => {
  const gate = createSessionStartGate();
  const privacy = createPrivacyAckSimulator();
  const attempt = gate.tryAcquire();
  const pending = privacy.start();
  privacy.decline();
  await pending;
  assert.equal(gate.release(attempt.attemptId), true);
  assert.equal(gate.tryAcquire().acquired, true);
});

test('F: lock can be acquired again after simulated initialization failure', async () => {
  const gate = createSessionStartGate();
  const attempt = gate.tryAcquire();
  try {
    await Promise.reject(new Error('mic failed'));
  } catch {
    assert.equal(gate.release(attempt.attemptId), true);
  }
  assert.equal(gate.tryAcquire().acquired, true);
});

/** Mirrors app.js: acquire gate synchronously, then await privacy. */
function createPrivacyAckSimulator() {
  /** @type {{ resolve: (value: boolean) => void } | null} */
  let pending = null;
  return {
    start() {
      return new Promise((resolve) => {
        pending = {resolve};
      });
    },
    accept() {
      pending?.resolve(true);
      pending = null;
    },
    decline() {
      pending?.resolve(false);
      pending = null;
    },
  };
}