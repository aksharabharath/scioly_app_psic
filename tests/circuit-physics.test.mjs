/**
 * Physics validation for ideal DC series circuit math (calculateCurrent).
 * Model: I = V / (R1 + R2); open switch → 0 A. See public/diagram.js.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCurrent } from '../public/diagram.js';

const TOL = 1e-12;

function approx(actual, expected, message) {
  assert.ok(
    Math.abs(actual - expected) <= TOL,
  `${message ?? 'values'}: expected ${expected}, got ${actual} (|Δ| > ${TOL})`,
  );
}

/** Loop current used for both ammeters; probe placement does not enter calculateCurrent. */
function loopCurrent(circuit) {
  return calculateCurrent(circuit);
}

function meterReadingA(circuit) {
  return loopCurrent(circuit);
}

function meterReadingB(circuit) {
  return loopCurrent(circuit);
}

test('Ohm\'s law: demonstration cases', () => {
  approx(calculateCurrent({ voltage: 6, first: 10, second: 20, mode: 'series' }), 0.2);
  approx(calculateCurrent({ voltage: 6, first: 10, second: 30, mode: 'series' }), 0.15);
});

test('Ohm\'s law: additional valid combinations', () => {
  const cases = [
    { voltage: 12, first: 4, second: 8, i: 1 },
    { voltage: 3, first: 5, second: 10, i: 0.2 },
    { voltage: 9, first: 30, second: 15, i: 0.2 },
    { voltage: 1.5, first: 2, second: 3, i: 0.3 },
    { voltage: 24, first: 100, second: 200, i: 0.08 },
  ];
  for (const { voltage, first, second, i } of cases) {
    approx(calculateCurrent({ voltage, first, second, mode: 'series' }), i,
      `${voltage} V, ${first}+${second} Ω`);
  }
});

test('equal current at both measurement points (single loop value)', () => {
  const configs = [
    { voltage: 6, first: 10, second: 20, mode: 'series' },
    { voltage: 6, first: 10, second: 30, mode: 'series' },
    { voltage: 9, first: 30, second: 15, mode: 'transfer' },
  ];
  for (const c of configs) {
    const a = meterReadingA(c);
    const b = meterReadingB(c);
    approx(a, b, 'meter A vs B');
    approx(a, c.voltage / (c.first + c.second), 'I vs V/R_total');
  }
});

test('resistor-order invariance: swap R1 and R2', () => {
  const pairs = [
    [10, 20],
    [10, 30],
    [5, 15],
    [30, 15],
  ];
  for (const [r1, r2] of pairs) {
    for (const voltage of [6, 9, 12]) {
      const forward = { voltage, first: r1, second: r2, mode: 'series' };
      const swapped = { voltage, first: r2, second: r1, mode: 'series' };
      approx(calculateCurrent(forward), calculateCurrent(swapped), 'swap order');
      approx(calculateCurrent(forward), voltage / (r1 + r2), 'total R');
    }
  }
});

test('at fixed voltage, higher total R lowers I; doubling R halves I', () => {
  const voltage = 6;
  const base = { voltage, first: 10, second: 20, mode: 'series' };
  const iBase = calculateCurrent(base);
  const iMoreR = calculateCurrent({ ...base, second: 40 });
  assert.ok(iMoreR < iBase, 'more resistance should reduce current');
  const iDoubleR = calculateCurrent({ ...base, first: 20, second: 40 });
  approx(iDoubleR, iBase / 2, 'doubling total resistance');
});

test('at fixed total resistance, doubling voltage doubles current', () => {
  const r1 = 10;
  const r2 = 20;
  const i6 = calculateCurrent({ voltage: 6, first: r1, second: r2, mode: 'series' });
  const i12 = calculateCurrent({ voltage: 12, first: r1, second: r2, mode: 'series' });
  approx(i12, i6 * 2, 'double voltage');
});

test('open switch yields zero current', () => {
  assert.equal(
    calculateCurrent({ voltage: 6, first: 10, second: 20, mode: 'switch', switchOpen: true }),
    0,
  );
  approx(
    calculateCurrent({ voltage: 6, first: 10, second: 20, mode: 'switch', switchOpen: false }),
    0.2,
  );
});

test('edge cases: non-positive and invalid inputs use intentional clamps and fallbacks', () => {
  // Negative components clamped to 0 (UI allows numeric state only; not a full validator).
  assert.equal(calculateCurrent({ voltage: 6, first: -5, second: 20, mode: 'series' }), 6 / 20);
  assert.equal(calculateCurrent({ voltage: -6, first: 10, second: 20, mode: 'series' }), 0);

  // Both resistances zero → no division; zero current.
  assert.equal(calculateCurrent({ voltage: 6, first: 0, second: 0, mode: 'series' }), 0);

  // Zero voltage → zero current (ideal source at 0 V).
  assert.equal(calculateCurrent({ voltage: 0, first: 10, second: 20, mode: 'series' }), 0);

  // Missing fields fall back to series demo defaults (6 V, 10 Ω, 20 Ω).
  approx(calculateCurrent({ mode: 'series' }), 0.2);
  approx(calculateCurrent({ voltage: 'bad', second: undefined, mode: 'series' }), 0.2);
  // null is finite as Number(null) === 0, so it is treated as 0 Ω (not the default).
  approx(calculateCurrent({ voltage: 6, first: null, second: 20, mode: 'series' }), 6 / 20);

  // Transfer mode defaults when fields missing.
  approx(calculateCurrent({ mode: 'transfer' }), 9 / 45);

  // Unknown mode → series defaults.
  approx(calculateCurrent({ mode: 'parallel' }), 0.2);
});