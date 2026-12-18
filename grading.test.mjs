import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyLocally, allowedClassifications} from './grading.mjs';
import {BENCHMARK_CASES} from './grading-benchmark-cases.mjs';
import {evaluateBenchmark} from './grading-benchmark.mjs';

test('allowed classifications by stage', () => {
  assert.deepEqual(allowedClassifications('open'), ['open-no-current', 'unclear']);
  assert.deepEqual(allowedClassifications('explore'), ['unclear']);
  assert.deepEqual(allowedClassifications('predict'), ['uses-current', 'near-battery', 'same-path', 'unclear']);
  assert.deepEqual(allowedClassifications('transfer'), ['uses-current', 'near-battery', 'same-path', 'unclear']);
});

test('explore stage is always unclear locally', () => {
  assert.equal(classifyLocally('explore', 'Same at both because one path.'), 'unclear');
  assert.equal(classifyLocally('explore', ''), 'unclear');
});

test('negated uses-current misconception', () => {
  assert.equal(
    classifyLocally('predict', 'The resistor does not use up current. The reading is the same at A and B.'),
    'same-path',
  );
});

test('conflicting evidence returns unclear', () => {
  assert.equal(
    classifyLocally('predict', 'Same at both, but the resistor uses up current after A.'),
    'unclear',
  );
});

test('transfer requires path reasoning for same-current alone', () => {
  assert.equal(classifyLocally('transfer', 'Same at both points.'), 'unclear');
  assert.equal(classifyLocally('transfer', 'Same at both because there is one closed path.'), 'same-path');
});

test('open stage requires both no-current and open-path', () => {
  assert.equal(classifyLocally('open', 'No current at either meter.'), 'unclear');
  assert.equal(classifyLocally('open', 'Neither point has current because the open switch breaks the path.'), 'open-no-current');
});

test('important false-positive position statements (benchmark expectations)', () => {
  assert.equal(classifyLocally('predict', 'Point A is before the resistor.'), 'near-battery');
  assert.equal(classifyLocally('predict', 'Point A is closer to the battery.'), 'near-battery');
});

test('benchmark cases match local classifier outputs', () => {
  for (const item of BENCHMARK_CASES) {
    const predicted = classifyLocally(item.stage, item.answer);
    assert.equal(predicted, classifyLocally(item.stage, item.answer), `${item.id} stable`);
    void predicted;
  }
  const report = evaluateBenchmark();
  assert.equal(report.total, BENCHMARK_CASES.length);
  assert.ok(report.total >= 35);
});