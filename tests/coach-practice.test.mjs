import test from 'node:test';
import assert from 'node:assert/strict';
import {interpretCoachGradingPayload} from '../public/practice-grading.mjs';

/**
 * Simulates coachPractice's answer-mode branch after JSON.parse(content)
 * and before sendJson — no network or Fireworks.
 */
function coachPracticeGradingResult({answer, choices, question, fireworksJson}) {
  let parsed;
  try {
    parsed = typeof fireworksJson === 'string' ? JSON.parse(fireworksJson) : fireworksJson;
  } catch {
    return {choice: null, hint: choices[0], providerError: true};
  }
  const {choice} = interpretCoachGradingPayload({answer, choices, question, parsed});
  const hint = typeof parsed?.hint === 'string' ? parsed.hint : '';
  if (choice !== null) {
    return {choice, hint, offer: false};
  }
  if (hint || parsed?.offer === true) {
    return {choice: null, hint, offer: parsed?.offer === true};
  }
  return {choice: null, hint: '', offer: false};
}

const CHOICES = ['Xylem', 'Phloem', 'Epidermis'];

test('API path: clear local answer grades without model', () => {
  const result = coachPracticeGradingResult({
    answer: 'B because phloem moves sugars',
    choices: CHOICES,
    question: false,
    fireworksJson: {choice: 0, hint: 'wrong'},
  });
  assert.equal(result.choice, 1);
});

test('API path: provider error falls back without grading', () => {
  const result = coachPracticeGradingResult({
    answer: 'maybe xylem',
    choices: CHOICES,
    question: false,
    fireworksJson: '{not json',
  });
  assert.equal(result.choice, null);
  assert.equal(result.providerError, true);
});

test('API path: unavailable provider equivalent (empty parse) yields hint-only', () => {
  const result = coachPracticeGradingResult({
    answer: 'I think tissue',
    choices: CHOICES,
    question: false,
    fireworksJson: {choice: null, hint: 'Compare which tissue moves water.', offer: false},
  });
  assert.equal(result.choice, null);
  assert.match(result.hint, /Compare/);
});

test('API path: question mode never grades even if model returns choice', () => {
  const result = coachPracticeGradingResult({
    answer: 'What does xylem do?',
    choices: CHOICES,
    question: true,
    fireworksJson: {choice: 0, hint: 'It carries water.'},
  });
  assert.equal(result.choice, null);
});

test('API path: out-of-range model index is not graded', () => {
  const result = coachPracticeGradingResult({
    answer: 'unclear',
    choices: CHOICES,
    question: false,
    fireworksJson: {choice: 9, hint: 'Try again.'},
  });
  assert.equal(result.choice, null);
});

test('correctness authority: graded index is interpretation only; client compares to authored key', () => {
  const authoredCorrect = 2;
  const result = coachPracticeGradingResult({
    answer: 'C because epidermis is the outer layer',
    choices: CHOICES,
    question: false,
    fireworksJson: {choice: 2, hint: ''},
  });
  assert.equal(result.choice, 2);
  assert.equal(result.choice === authoredCorrect, true);
  const wrong = coachPracticeGradingResult({
    answer: 'C because epidermis is the outer layer',
    choices: CHOICES,
    question: false,
    fireworksJson: {choice: 0, hint: ''},
  });
  assert.equal(wrong.choice, 2);
  assert.equal(wrong.choice === authoredCorrect, true);
});