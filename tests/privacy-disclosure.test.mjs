import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join, resolve} from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'public/index.html'), 'utf8');

function sliceBetween(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.ok(start >= 0, `missing ${startMarker}`);
  const end = source.indexOf(endMarker, start);
  assert.ok(end > start, `missing ${endMarker}`);
  return source.slice(start, end);
}

const privacyBody = sliceBetween(
  html,
  '<div class="privacy-body" tabindex="-1">',
  '<p class="privacy-ack-note">',
);

const GUEST_NOTICE_SNIPPET = `<dialog id="test-drive-dialog" aria-labelledby="test-drive-title" aria-describedby="test-drive-intro">
  <div class="privacy-heading">
    <h2 id="test-drive-title">Guest Circuit Lab notice</h2>
    <button type="button" id="test-drive-close">Close</button>
  </div>
  <div class="privacy-body">
    <p id="test-drive-intro">You are exploring <strong>Series Circuits</strong> without signing in. Nothing is saved to an account.</p>
    <ul>
      <li><strong>Guest mode is text-only:</strong> type your prediction and reasoning in the box below and press Send. Microphone and hosted voice are not used in this demo.</li>
      <li><strong>Meter readings (A)</strong> come from Pip’s physics code. <strong>Interpretation</strong> of your explanation may use AI when enabled, or local rules when it is not.</li>
      <li>Do not enter your name or other personal information.</li>
      <li>AI can be wrong — verify science with a coach or official sources.</li>
    </ul>
  </div>
  <p class="privacy-ack-note">This is not parental consent or a privacy agreement for a full account.</p>
  <div class="actions privacy-actions">
    <button type="button" id="test-drive-continue" class="primary">Continue guest demo</button>
  </div>
</dialog>`;

test('privacy dialog identifies both deployment modes', () => {
  assert.match(privacyBody, /two deployment modes/i);
  assert.match(privacyBody, /Vercel guest Circuit Lab/i);
  assert.match(privacyBody, /Signed-in accounts/i);
});

test('privacy dialog scopes SQLite and Deepgram to full server', () => {
  const guestSection = sliceBetween(privacyBody, 'privacy-guest-heading', 'privacy-fullserver-heading');
  const fullSection = sliceBetween(privacyBody, 'privacy-fullserver-heading', 'privacy-providers-heading');

  assert.match(guestSection, /does <strong>not<\/strong> use the SQLite/i);
  assert.match(guestSection, /Text-only/i);
  assert.match(guestSection, /Deepgram transcription.*<strong>not<\/strong>/i);
  assert.doesNotMatch(guestSection, /Store <strong>usernames<\/strong> in SQLite/i);

  assert.match(fullSection, /Store <strong>usernames<\/strong>/i);
  assert.match(fullSection, /Turso on Vercel production/i);
  assert.match(fullSection, /Send <strong>voice recordings<\/strong> to Deepgram/i);

  const limitsSection = privacyBody.slice(privacyBody.indexOf('privacy-limits-heading'));
  assert.match(limitsSection, /delete their account/i);
  assert.match(limitsSection, /local storage/i);
  assert.match(limitsSection, /cleared site data/i);
  assert.doesNotMatch(limitsSection, /browser visit only/i);
  assert.doesNotMatch(limitsSection, /in memory—not stored/i);
});

test('privacy dialog discloses optional Fireworks on guest without denying external transmission', () => {
  assert.match(privacyBody, /external AI/i);
  assert.match(privacyBody, /may be sent to <strong>Fireworks\/DeepSeek<\/strong>/i);
  assert.match(privacyBody, /off<\/strong> on production/i);
  assert.doesNotMatch(privacyBody, /never (?:sent|transmitted|shared) externally/i);
  assert.doesNotMatch(privacyBody, /guest.*never.*Fireworks/is);
});

test('privacy dialog keeps aria hooks and guest notice unchanged', () => {
  assert.match(html, /id="privacy-dialog" aria-labelledby="privacy-title" aria-describedby="privacy-intro"/);
  assert.match(html, /id="privacy-intro"/);
  assert.ok(html.includes(GUEST_NOTICE_SNIPPET), 'Guest Circuit Lab notice must remain unchanged');
});