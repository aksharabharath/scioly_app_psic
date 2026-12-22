import test from 'node:test';
import assert from 'node:assert/strict';
import {
  landingHeroIntroHtml,
  hostNoticeText,
  guestBannerText,
  guestReadyStatusLabel,
  landingNoteText,
} from '../public/guest-copy.mjs';

test('guest-only copy avoids account and voice promises', () => {
  assert.match(landingHeroIntroHtml(true), /guest tutoring without creating an account/i);
  assert.doesNotMatch(landingHeroIntroHtml(true), /sign in/i);
  assert.match(hostNoticeText(true), /guest-only preview/i);
  assert.match(guestBannerText({ guestOnlyHost: true }), /Type your explanations/i);
  assert.equal(guestBannerText({ guestOnlyHost: false }), null);
});

test('local public copy still mentions sign-in and progress', () => {
  assert.match(landingHeroIntroHtml(false), /sign in/i);
  assert.match(landingHeroIntroHtml(false), /saved progress/i);
});

test('guest ready status is typing-oriented', () => {
  assert.match(guestReadyStatusLabel(), /type your explanation/i);
});

test('landing note uses student-friendly optional-AI disclosure', () => {
  for (const guestOnly of [false, true]) {
    const note = landingNoteText(guestOnly);
    assert.match(note, /built-in rules/i);
    assert.match(note, /optional AI/i);
    assert.doesNotMatch(note, /when the server is configured/i);
  }
});