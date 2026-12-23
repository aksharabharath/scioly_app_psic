import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyLocally, allowedClassifications} from '../grading.mjs';
import {BENCHMARK_CASES} from '../scripts/grading-benchmark-cases.mjs';
import {HOLDOUT_CASES} from '../scripts/grading-holdout-cases.mjs';
import {REVIEWED_REGRESSION_CASES} from '../scripts/grading-reviewed-regression-cases.mjs';
import {V2_CONTROLLED_PARAPHRASE_CASES} from '../scripts/grading-v2-controlled-paraphrase-cases.mjs';
import {evaluateBenchmark} from '../scripts/grading-benchmark.mjs';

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

test('Round 1 priority: contradictory same and less after load (P20)', () => {
  assert.equal(
    classifyLocally('predict', 'The current is the same but less after the load.'),
    'unclear',
  );
});

test('Round 1 priority: power used up vs equal amperage without resolution (P21)', () => {
  assert.equal(
    classifyLocally(
      'predict',
      'Power gets used up going through the resistor, but amperage is equal at both points.',
    ),
    'unclear',
  );
});

test('Round 1 priority: resolved misconception correction (X05)', () => {
  assert.equal(
    classifyLocally(
      'predict',
      "I used to think B was lower after the load eats current, but actually in series the amperage is the same at A and B since charge can't peel off sideways.",
    ),
    'same-path',
  );
});

test('Round 1 priority: negated misconception still same-path (regression)', () => {
  assert.equal(
    classifyLocally('predict', 'The resistor does not use up current. The reading is the same at A and B.'),
    'same-path',
  );
});

test('Round 1 priority: clear uses-current unchanged', () => {
  assert.equal(
    classifyLocally('predict', 'The first resistor uses up current, so meter B reads less.'),
    'uses-current',
  );
});

test('transfer requires path reasoning for same-current alone', () => {
  assert.equal(classifyLocally('transfer', 'Same at both points.'), 'unclear');
  assert.equal(classifyLocally('transfer', 'Same at both because there is one closed path.'), 'same-path');
});

test('transfer stage guest fresh-circuit explanations (correct, incorrect, uncertain)', () => {
  const reported =
    'The current is the same at A and B because there is still only one continuous path.';
  assert.equal(classifyLocally('transfer', reported), 'same-path');
  assert.equal(
    classifyLocally('transfer', 'The current is the same at both points because the circuit has one continuous path.'),
    'same-path',
  );
  assert.equal(
    classifyLocally('transfer', 'The first resistor uses up some of the current, so less reaches B.'),
    'uses-current',
  );
  assert.equal(classifyLocally('transfer', "I don't know why the readings would match."), 'unclear');
  assert.equal(classifyLocally('transfer', 'There is only one continuous path.'), 'unclear');
});

test('open stage requires both no-current and open-path', () => {
  assert.equal(classifyLocally('open', 'No current at either meter.'), 'unclear');
  assert.equal(classifyLocally('open', 'Neither point has current because the open switch breaks the path.'), 'open-no-current');
  assert.equal(classifyLocally('open', 'There is no current.'), 'unclear');
  assert.equal(classifyLocally('open', 'The switch is open.'), 'unclear');
  assert.equal(
    classifyLocally('open', 'Current stops flowing because the path is broken at the switch.'),
    'open-no-current',
  );
});

test('position-only statements stay unclear (false-positive regression)', () => {
  assert.equal(classifyLocally('predict', 'Point A is before the resistor.'), 'unclear');
  assert.equal(classifyLocally('predict', 'Point A is closer to the battery.'), 'unclear');
  assert.equal(classifyLocally('predict', 'Meter A is ahead of the 20 ohm resistor.'), 'unclear');
  assert.equal(classifyLocally('transfer', 'B is nearer to the battery than A.'), 'unclear');
});

test('causal proximity still counts as near-battery misconception', () => {
  assert.equal(classifyLocally('predict', 'A because it is closer to the battery.'), 'near-battery');
  assert.equal(classifyLocally('predict', 'Since it is before the resistor I pick A.'), 'near-battery');
});

test('negated proximity reasoning is not near-battery', () => {
  assert.equal(
    classifyLocally('predict', 'Not because it is closer to the battery; the current is the same.'),
    'same-path',
  );
});

test('paraphrase recognition regressions (prior benchmark mismatches)', () => {
  assert.equal(classifyLocally('predict', 'Electricity gets used up passing through the bulb.'), 'uses-current');
  assert.equal(classifyLocally('predict', 'Power gets used up going through the resistor.'), 'uses-current');
  assert.equal(classifyLocally('predict', 'Current is lower on the other side of the resistor.'), 'uses-current');
  assert.equal(classifyLocally('predict', 'Resistors do not eat current; both meters match.'), 'same-path');
  assert.equal(
    classifyLocally('transfer', 'The amperage stays identical at both meters since there are no branches.'),
    'same-path',
  );
});

test('open-stage paraphrases and contradictions', () => {
  assert.equal(
    classifyLocally('open', 'Current stopped flowing when the loop became incomplete.'),
    'open-no-current',
  );
  assert.equal(
    classifyLocally('open', 'No current, but both meters still read 0.2 amps.'),
    'unclear',
  );
});

test('very short ambiguous answers remain unclear', () => {
  assert.equal(classifyLocally('predict', 'A'), 'unclear');
  assert.equal(classifyLocally('transfer', 'Same'), 'unclear');
});

test('held-out diagnostic regressions (synthetic cases)', () => {
  assert.equal(
    classifyLocally('predict', 'Bulbs do not eat amperage; both gauges agree.'),
    'same-path',
  );
  assert.equal(
    classifyLocally('predict', 'Some of the charge gets used in the lamp.'),
    'uses-current',
  );
  assert.equal(
    classifyLocally('transfer', 'Identical amps all around because nothing branches off.'),
    'same-path',
  );
  assert.equal(
    classifyLocally('open', 'Flow ceases when the incomplete circuit opens at the switch.'),
    'open-no-current',
  );
  assert.equal(
    classifyLocally('open', 'No electrons flow; the loop is interrupted.'),
    'open-no-current',
  );
  assert.equal(
    classifyLocally('predict', 'Equal all around — not stronger at the battery end.'),
    'same-path',
  );
  assert.equal(
    classifyLocally('predict', 'Equal all around but the lamp drains current downstream.'),
    'unclear',
  );
  assert.equal(classifyLocally('transfer', 'Just a single series loop.'), 'unclear');
  assert.equal(classifyLocally('open', 'There is no current.'), 'unclear');
  assert.equal(classifyLocally('predict', 'Probe A sits upstream of the first resistor.'), 'unclear');
});

test('reviewed-dataset failure-pattern regressions', () => {
  for (const item of REVIEWED_REGRESSION_CASES) {
    assert.equal(
      classifyLocally(item.stage, item.answer),
      item.expected,
      `${item.id}: got ${classifyLocally(item.stage, item.answer)}, expected ${item.expected}`,
    );
  }
});

test('held-out benchmark cases match expected labels', () => {
  for (const item of HOLDOUT_CASES) {
    assert.equal(
      classifyLocally(item.stage, item.answer),
      item.expected,
      `${item.id}: got ${classifyLocally(item.stage, item.answer)}, expected ${item.expected}`,
    );
  }
});

test('v2 controlled paraphrase experiment cases (2026-12-22)', () => {
  let positives = 0;
  let negatives = 0;
  let positivesPassed = 0;
  let negativesPassed = 0;
  for (const item of V2_CONTROLLED_PARAPHRASE_CASES) {
    const predicted = classifyLocally(item.stage, item.answer);
    const isNegative = item.expected === 'unclear';
    if (isNegative) negatives += 1;
    else positives += 1;
    assert.equal(
      predicted,
      item.expected,
      `${item.id} (${item.category}): got ${predicted}, expected ${item.expected}`,
    );
    if (isNegative) negativesPassed += 1;
    else positivesPassed += 1;
  }
  assert.equal(positivesPassed, positives);
  assert.equal(negativesPassed, negatives);
  assert.ok(V2_CONTROLLED_PARAPHRASE_CASES.length >= 10);
});

test('full synthetic benchmark expects match classifier output', () => {
  const report = evaluateBenchmark();
  assert.equal(report.total, BENCHMARK_CASES.length);
  assert.ok(report.total >= 35);
  for (const item of BENCHMARK_CASES) {
    const predicted = classifyLocally(item.stage, item.answer);
    assert.equal(
      predicted,
      item.expected,
      `${item.id}: got ${predicted}, expected ${item.expected}`,
    );
  }
  assert.equal(report.mismatches.length, 0);
});