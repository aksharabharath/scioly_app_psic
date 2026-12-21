#!/usr/bin/env node
import {fileURLToPath} from 'node:url';
import {evaluateBenchmark} from './grading-benchmark.mjs';
import {HOLDOUT_CASES} from './grading-holdout-cases.mjs';
import {CLASSIFICATION_LABELS} from './grading-benchmark-cases.mjs';

function formatPercent(value) {
  return `${(value * 100).toFixed(1)}%`;
}

function printHoldoutReport(report) {
  console.log('Science Olympiad Lab — HELD-OUT local classifier benchmark (synthetic cases only)');
  console.log('Independent of the 44-case development suite; not real student data.');
  console.log(`Total examples: ${report.total}`);
  console.log(`Correct: ${report.correct}  Incorrect: ${report.incorrect}`);
  console.log(`Overall accuracy: ${formatPercent(report.accuracy)}`);
  console.log(`Abstention rate (predicted unclear): ${formatPercent(report.abstentionRate)}`);
  console.log(`False positives when expected=unclear: ${report.falsePositivesOnUnclear.length}`);
  console.log('');
  console.log('Per-class metrics:');
  for (const label of CLASSIFICATION_LABELS) {
    const stats = report.perClass[label];
    console.log(
      `  ${label.padEnd(16)} P=${formatPercent(stats.precision)} R=${formatPercent(stats.recall)} F1=${formatPercent(stats.f1)} (tp=${stats.tp} fp=${stats.fp} fn=${stats.fn})`,
    );
  }
  console.log('');
  console.log('Confusion matrix (rows=expected, cols=predicted):');
  console.log(['expected\\pred', ...CLASSIFICATION_LABELS].join('\t'));
  for (const expected of CLASSIFICATION_LABELS) {
    const row = [expected, ...CLASSIFICATION_LABELS.map((predicted) => String(report.confusion[expected][predicted]))];
    console.log(row.join('\t'));
  }
  console.log('');
  const falsePositives = report.results.filter((row) => row.expected === 'unclear' && row.predicted !== 'unclear');
  const falseNegatives = report.results.filter((row) => row.expected !== 'unclear' && row.predicted !== row.expected);
  console.log(`False positives (expected unclear, predicted label): ${falsePositives.length}`);
  for (const row of falsePositives) {
    console.log(`  ${row.id} → ${row.predicted}: ${JSON.stringify(row.answer)}`);
  }
  console.log(`False negatives / label misses (expected label, wrong prediction): ${falseNegatives.length}`);
  for (const row of falseNegatives) {
    console.log(`  ${row.id} expected ${row.expected}, got ${row.predicted}: ${JSON.stringify(row.answer)}`);
  }
  console.log('');
  if (report.mismatches.length) {
    console.log('All mismatches:');
    for (const row of report.mismatches) {
      console.log(`  ${row.id} [${row.stage}] expected=${row.expected} predicted=${row.predicted}`);
      console.log(`    ${JSON.stringify(row.answer)}`);
    }
  } else {
    console.log('Mismatches: none');
  }
}

export function evaluateHoldoutBenchmark() {
  return evaluateBenchmark(HOLDOUT_CASES);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  printHoldoutReport(evaluateHoldoutBenchmark());
}