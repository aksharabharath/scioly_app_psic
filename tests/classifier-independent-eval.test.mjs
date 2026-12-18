import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execSync} from 'node:child_process';
import {BENCHMARK_CASES} from '../scripts/grading-benchmark-cases.mjs';
import {HOLDOUT_CASES} from '../scripts/grading-holdout-cases.mjs';
import {REVIEWED_REGRESSION_CASES} from '../scripts/grading-reviewed-regression-cases.mjs';
import {INDEPENDENT_CASES} from '../docs/validation/independent_evaluation/independent_cases_reviewed.mjs';
import {classifyLocally} from '../grading.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wave2Csv = resolve(repoRoot, 'docs/evidence/validation/independent_eval_wave2_candidates.csv');

function normalizeAnswer(text) {
  return String(text).trim().toLowerCase();
}

function loadWave2Answers() {
  const lines = readFileSync(wave2Csv, 'utf8').trim().split('\n');
  const answers = [];
  for (let i = 1; i < lines.length; i += 1) {
    const m = lines[i].match(/^[^,]+,[^,]+,"((?:[^"]|"")*)"/);
    if (m) answers.push(m[1].replaceAll('""', '"'));
  }
  return answers;
}

function allDevelopmentAnswers() {
  return [
    ...BENCHMARK_CASES,
    ...HOLDOUT_CASES,
    ...REVIEWED_REGRESSION_CASES,
    ...INDEPENDENT_CASES.map((c) => ({answer: c.answer})),
  ].map((r) => normalizeAnswer(r.answer));
}

test('wave-1 independent cases are not wired into node --test grading fixtures', () => {
  const gradingTest = readFileSync(resolve(repoRoot, 'tests/grading.test.mjs'), 'utf8');
  assert.ok(!gradingTest.includes('INDEPENDENT_CASES'));
  assert.ok(!gradingTest.includes('independent_cases_reviewed'));
});

test('wave-2 candidate answers do not duplicate existing fixture strings', () => {
  const dev = new Set(allDevelopmentAnswers());
  const wave2 = loadWave2Answers();
  assert.ok(wave2.length >= 30);
  for (const answer of wave2) {
    assert.ok(!dev.has(normalizeAnswer(answer)), `duplicate answer: ${answer.slice(0, 60)}`);
  }
});

test('wave-1 frozen set scores 27/30 at current grader (audit snapshot)', () => {
  let correct = 0;
  for (const row of INDEPENDENT_CASES) {
    if (classifyLocally(row.stage, row.answer) === row.expected) correct += 1;
  }
  assert.equal(correct, 27);
  assert.equal(INDEPENDENT_CASES.length, 30);
});

test('independent evaluation runner: wave1 produces COMPLETE report', () => {
  const out = execSync(
    'node docs/evidence/validation/run_classifier_independent_eval.mjs --dataset wave1',
    {cwd: repoRoot, encoding: 'utf8'},
  );
  const payload = JSON.parse(out);
  assert.equal(payload.status, 'COMPLETE');
  assert.equal(payload.correct, 27);
  assert.equal(payload.falsePositivesOnExpectedUnclear, 0);
  assert.ok(payload.frozenChecksums);
});

test('independent evaluation runner: wave2 withholds accuracy', () => {
  const out = execSync(
    'node docs/evidence/validation/run_classifier_independent_eval.mjs --dataset wave2',
    {cwd: repoRoot, encoding: 'utf8'},
  );
  const payload = JSON.parse(out);
  assert.equal(payload.status, 'PENDING_INDEPENDENT_LABELING');
  assert.equal(payload.labeledCases, 0);
  assert.equal(payload.accuracy, undefined);
});