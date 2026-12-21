import test from 'node:test';
import assert from 'node:assert/strict';
import {
  pickAnswer,
  resolveCoachChoice,
  sanitizeModelChoice,
  interpretCoachGradingPayload,
  choiceEvidenceIndexes,
  isExplanatoryRequest,
  answerLetterIndexes,
  isConciseLetterAnswer,
} from '../public/practice-grading.mjs';

const BOTANY = ['Phloem', 'Epidermis', 'Xylem'];

test('paraphrase: different wording for the correct choice', () => {
  assert.equal(
    pickAnswer('Xylem carries water upward from the roots', BOTANY),
    2,
  );
});

test('incorrect option that shares vocabulary stays ambiguous', () => {
  assert.equal(
    pickAnswer('phloem or xylem', BOTANY),
    -1,
  );
});

test('negated choice text is not matched', () => {
  assert.equal(pickAnswer('not xylem, it must be phloem', BOTANY), 0);
  assert.equal(pickAnswer('definitely not the phloem', BOTANY), -1);
});

test('ambiguous or incomplete responses return -1', () => {
  assert.equal(pickAnswer('maybe epidermis', BOTANY), -1);
  assert.equal(pickAnswer('tissue', BOTANY), -1);
});

test('letter answers map deterministically', () => {
  assert.equal(pickAnswer('B because it is the outer layer', BOTANY), 1);
  assert.equal(pickAnswer('I choose C since roots need water', BOTANY), 2);
});

test('sanitizeModelChoice rejects out-of-range and non-integer indices', () => {
  const choices = ['A', 'B', 'C'];
  assert.equal(sanitizeModelChoice({choice: 2}, choices, false), 2);
  assert.equal(sanitizeModelChoice({choice: 3}, choices, false), null);
  assert.equal(sanitizeModelChoice({choice: 1.5}, choices, false), null);
  assert.equal(sanitizeModelChoice({choice: '1'}, choices, false), null);
  assert.equal(sanitizeModelChoice({choice: 0}, choices, true), null);
});

test('resolveCoachChoice: local parsing overrides conflicting AI index', () => {
  assert.equal(resolveCoachChoice('Answer B because epidermis', BOTANY, 2), 1);
});

test('resolveCoachChoice: rejects AI grade without unique textual evidence', () => {
  assert.equal(resolveCoachChoice('I am not sure', BOTANY, 2), null);
  assert.equal(resolveCoachChoice('maybe transport tissue', BOTANY, 2), null);
});

test('resolveCoachChoice: accepts AI only when evidence uniquely matches', () => {
  const long = [
    'Respiration uses dissolved oxygen',
    'Photosynthesis speeds up in darkness',
    'Water stops holding any gases',
  ];
  const text = 'Respiration uses dissolved oxygen in the dark';
  assert.deepEqual(choiceEvidenceIndexes(text, long), [0]);
  assert.equal(resolveCoachChoice(text, long, 0), 0);
  assert.equal(resolveCoachChoice(text, long, 1), 0);
});

test('interpretCoachGradingPayload mirrors coach API grading path', () => {
  const choices = ['Travel time', 'Ramp angle', 'Cart mass'];
  const answer = 'The dependent variable is travel time';
  const ambiguous = interpretCoachGradingPayload({
    answer: 'could be time or angle',
    choices,
    question: false,
    parsed: {choice: 0, hint: 'graded'},
  });
  assert.equal(ambiguous.choice, null);

  const graded = interpretCoachGradingPayload({
    answer,
    choices,
    question: false,
    parsed: {choice: 0, hint: ''},
  });
  assert.equal(graded.choice, 0);

  const question = interpretCoachGradingPayload({
    answer: 'What is a dependent variable?',
    choices,
    question: true,
    parsed: {choice: 0, hint: 'It is what you measure.'},
  });
  assert.equal(question.choice, null);
});

test('malformed AI choice never produces a grade through interpreter', () => {
  const choices = ['A', 'B', 'C'];
  assert.equal(
    interpretCoachGradingPayload({
      answer: 'letter A',
      choices,
      question: false,
      parsed: {choice: null},
    }).choice,
    null,
  );
  assert.equal(
    interpretCoachGradingPayload({
      answer: 'A because first option',
      choices,
      question: false,
      parsed: {},
    }).choice,
    0,
  );
});

test('concise letter-only answers', () => {
  assert.equal(isConciseLetterAnswer('A'), true);
  assert.equal(pickAnswer('A', BOTANY), 0);
  assert.equal(pickAnswer('Option B.', BOTANY), 1);
});

test('letter answer with matching explanation', () => {
  assert.equal(pickAnswer('B because epidermis is the outer layer', BOTANY), 1);
  assert.equal(pickAnswer('I choose C since xylem carries water upward', BOTANY), 2);
});

test('contradictory leading-letter answers stay unclear', () => {
  assert.equal(
    pickAnswer('A because xylem, but actually B because phloem', BOTANY),
    -1,
  );
  assert.equal(
    pickAnswer('C is my first thought, but I think B is correct', BOTANY),
    -1,
  );
  assert.equal(pickAnswer('Option A, not B', BOTANY), -1);
  assert.deepEqual(answerLetterIndexes('Option A, not B', 3), [0, 1]);
});

test('hedging anywhere blocks confident substring grading', () => {
  assert.equal(pickAnswer('It is probably xylem', BOTANY), -1);
  assert.equal(pickAnswer('I guess the answer is phloem', BOTANY), -1);
  assert.equal(pickAnswer('Maybe it could be epidermis', BOTANY), -1);
  assert.equal(pickAnswer("I'm not completely sure, but xylem", BOTANY), -1);
  assert.equal(resolveCoachChoice('It is probably xylem', BOTANY, 2), null);
});

test('indirect negation and clear alternative support', () => {
  assert.equal(pickAnswer('Xylem is wrong.', BOTANY), -1);
  assert.equal(pickAnswer('Xylem is not correct.', BOTANY), -1);
  assert.equal(pickAnswer("I don't think xylem is the answer.", BOTANY), -1);
  assert.equal(pickAnswer('Not xylem, phloem instead.', BOTANY), 0);
  assert.equal(pickAnswer('Xylem is wrong, phloem carries sugars.', BOTANY), 0);
});

test('explanatory requests are not treated as answers', () => {
  assert.equal(isExplanatoryRequest('Explain xylem.'), true);
  assert.equal(isExplanatoryRequest('Can you teach me about phloem?'), true);
  assert.equal(isExplanatoryRequest('What does epidermis do?'), true);
  assert.equal(isExplanatoryRequest('Phloem carries sugars to the roots.'), false);
  assert.equal(pickAnswer('Explain xylem.', BOTANY), -1);
});

test('botany transfer case from lesson content', () => {
  const transfer = ['Xylem', 'Phloem', 'Epidermis'];
  assert.equal(
    pickAnswer('Phloem moves sugars from the leaf to the roots.', transfer),
    1,
  );
});

test('similar-sounding wrong choice with AI hallucination stays ungraded', () => {
  const choices = [
    'From the blood into the alveolus',
    'From the alveolus into capillary blood',
    'Straight into the stomach',
  ];
  const wrong = 'oxygen goes from blood into the alveolus';
  assert.equal(pickAnswer(wrong, choices), -1);
  assert.equal(resolveCoachChoice(wrong, choices, 1), null);
});