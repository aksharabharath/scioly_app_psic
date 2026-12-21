import test from 'node:test';
import assert from 'node:assert/strict';
import {createPrivacyGate} from '../public/privacy-gate.mjs';

test('concurrent gated requests share one session and all settle together', async () => {
  const gate = createPrivacyGate();
  const first = gate.requestGated();
  assert.equal(first.shouldOpenDialog, true);
  assert.equal(gate.hasPendingGate(), true);

  const second = gate.requestGated();
  assert.equal(second.shouldOpenDialog, false);

  let dialogsOpened = 0;
  function openDialog(shouldOpen) {
    if (shouldOpen) dialogsOpened += 1;
  }

  openDialog(first.shouldOpenDialog);
  openDialog(second.shouldOpenDialog);
  assert.equal(dialogsOpened, 1);

  const results = Promise.all([first.promise, second.promise]);
  gate.complete(true);
  assert.deepEqual(await results, [true, true]);
  assert.equal(gate.isAcknowledged(), true);
  assert.equal(gate.hasPendingGate(), false);

  const third = gate.requestGated();
  assert.equal(third.shouldOpenDialog, false);
  assert.equal(await third.promise, true);
});

test('close rejects every waiting caller and clears pending state', async () => {
  const gate = createPrivacyGate();
  const a = gate.requestGated();
  const b = gate.requestGated();
  const results = Promise.all([a.promise, b.promise]);
  gate.complete(false);
  assert.deepEqual(await results, [false, false]);
  assert.equal(gate.isAcknowledged(), false);
  assert.equal(gate.hasPendingGate(), false);
});

test('reset settles pending waiters false and clears acknowledgement', async () => {
  const gate = createPrivacyGate();
  gate.complete(true);
  assert.equal(gate.isAcknowledged(), true);

  gate.reset();
  assert.equal(gate.isAcknowledged(), false);

  const pending = gate.requestGated();
  const settled = pending.promise.then((value) => value);
  gate.reset();
  assert.equal(await settled, false);
});