import test from 'node:test';
import assert from 'node:assert/strict';
import { eventGroups, practiceLessons } from '../public/olympiad.js';
import { lessonAvailabilityMeta } from '../public/dashboard.js';

const INTERACTIVE_IDS = new Set(['series', 'switches']);
const GUEST_INTERACTIVE = new Set(['series']);

test('Division B catalog exposes 23 events with valid lesson metadata', () => {
  const events = eventGroups.flatMap((group) => group.lessons);
  const eventNames = new Set(events.map((lesson) => lesson.event));
  assert.equal(eventNames.size, 23, 'expected 23 distinct Division B events');
  assert.equal(practiceLessons.size, events.length);
  for (const lesson of events) {
    assert.match(lesson.id, /^[a-z0-9-]+$/);
    assert.ok(lesson.title);
    assert.ok(lesson.setup);
    assert.ok(lesson.question);
    assert.equal(lesson.choices.length, 3);
    assert.ok(lesson.url.startsWith('https://www.soinc.org/'));
  }
});

test('Scrambler official resource link uses soinc.org scrambler-b slug', () => {
  const scrambler = practiceLessons.get('scrambler-b-0');
  assert.ok(scrambler);
  assert.equal(scrambler.url, 'https://www.soinc.org/scrambler-b');
});

test('every catalog lesson except guest series has a sign-in-required or guided label', () => {
  const catalogIds = new Set([
    ...practiceLessons.keys(),
    ...INTERACTIVE_IDS,
  ]);
  assert.equal(catalogIds.size, practiceLessons.size + INTERACTIVE_IDS.size);

  for (const lessonId of catalogIds) {
    const meta = lessonAvailabilityMeta(lessonId);
    assert.ok(meta.badge, `missing badge for ${lessonId}`);
    if (GUEST_INTERACTIVE.has(lessonId)) {
      assert.match(meta.badge, /Guest Interactive Demo/i);
    } else {
      assert.match(meta.badge, /Sign-in Required/i);
    }
  }
});

test('interactive circuit labs are openable lesson ids', () => {
  for (const id of INTERACTIVE_IDS) {
    const meta = lessonAvailabilityMeta(id);
    assert.match(meta.badge, /Interactive/i);
  }
});