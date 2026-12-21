import test from 'node:test';
import assert from 'node:assert/strict';
import {
  landingHeroIntroHtml,
  hostNoticeText,
  guestBannerText,
  guestReadyStatusLabel,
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