import assert from 'node:assert/strict';
import test from 'node:test';
import { lessonAvailabilityMeta } from '../public/dashboard.js';

test('lessonAvailabilityMeta labels match product capabilities', () => {
  assert.deepEqual(lessonAvailabilityMeta('series'), {
    badge: 'Guest Interactive Demo',
    statusClass: 'lesson-availability is-guest-demo',
    featured: true,
    footnote: '',
  });
  assert.deepEqual(lessonAvailabilityMeta('switches'), {
    badge: 'Interactive Lab · Sign-in Required',
    statusClass: 'lesson-availability is-interactive-lab',
    featured: false,
    footnote: '',
  });
  const circuitLab = lessonAvailabilityMeta('circuit-lab-b');
  assert.equal(circuitLab.badge, 'Guided Practice · Sign-in Required');
  assert.match(circuitLab.footnote, /not a live circuit simulation/i);
  const botany = lessonAvailabilityMeta('botany-b');
  assert.equal(botany.badge, 'Guided Practice · Sign-in Required');
  assert.equal(botany.footnote, '');
});