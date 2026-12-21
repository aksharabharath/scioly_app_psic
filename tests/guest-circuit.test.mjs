import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GUEST_CIRCUIT_LESSON_ID,
  GUEST_CIRCUIT_HASH,
  isGuestCircuitLesson,
  guestHashActive,
  isGuestNoticeAckedInTab,
  setGuestNoticeAckedInTab,
} from '../public/guest-demo.mjs';
import {calculateCurrent} from '../public/diagram.js';
import {TEST_DRIVE_LESSON_ID, isTestDriveLesson} from '../public/test-drive.mjs';

test('guest circuit lesson id is interactive series lab', () => {
  assert.equal(GUEST_CIRCUIT_LESSON_ID, 'series');
  assert.equal(GUEST_CIRCUIT_HASH, '#guest/circuit');
  assert.ok(isGuestCircuitLesson('series'));
  assert.ok(!isGuestCircuitLesson('botany-b'));
  assert.ok(!isGuestCircuitLesson('switches'));
});

test('test-drive shim points at guest circuit (not botany)', () => {
  assert.equal(TEST_DRIVE_LESSON_ID, 'series');
  assert.ok(isTestDriveLesson({id: 'series'}));
  assert.ok(!isTestDriveLesson({id: 'botany-b'}));
});

test('guest notice acknowledgement is tab-scoped in sessionStorage', () => {
  const store = new Map();
  const original = globalThis.sessionStorage;
  globalThis.sessionStorage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => { store.set(key, String(value)); },
    removeItem: (key) => { store.delete(key); },
  };
  try {
    assert.equal(isGuestNoticeAckedInTab(), false);
    setGuestNoticeAckedInTab(true);
    assert.equal(isGuestNoticeAckedInTab(), true);
    setGuestNoticeAckedInTab(false);
    assert.equal(isGuestNoticeAckedInTab(), false);
  } finally {
    globalThis.sessionStorage = original;
  }
});

test('guestHashActive recognizes circuit hash variants', () => {
  const original = globalThis.location;
  globalThis.location = {hash: '#guest/circuit'};
  assert.ok(guestHashActive());
  globalThis.location = {hash: '#/guest-series'};
  assert.ok(guestHashActive());
  globalThis.location = {hash: ''};
  assert.ok(!guestHashActive());
  globalThis.location = original;
});

test('calculateCurrent updates when resistance changes', () => {
  const base = {voltage: 6, first: 10, second: 20, mode: 'series'};
  assert.equal(calculateCurrent(base), 0.2);
  assert.equal(calculateCurrent({...base, second: 30}), 0.15);
  assert.equal(calculateCurrent({...base, mode: 'switch', switchOpen: true}), 0);
});

test('empty explanation classify path does not throw (local grading)', async () => {
  const {classifyLocally} = await import('../grading.mjs');
  assert.equal(classifyLocally('predict', ''), 'unclear');
  assert.equal(classifyLocally('predict', '   '), 'unclear');
});