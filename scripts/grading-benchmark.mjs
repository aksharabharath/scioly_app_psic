#!/usr/bin/env node
import {fileURLToPath} from 'node:url';
import {classifyLocally} from '../grading.mjs';
import {BENCHMARK_CASES, CLASSIFICATION_LABELS} from './grading-benchmark-cases.mjs';

export function evaluateBenchmark(cases = BENCHMARK_CASES, classify = classifyLocally) {
  const results = cases.map((item) => ({
    ...item,
    predicted: classify(item.stage, item.answer),
  }));
  const total = results.length;
  const correct = results.filter((row) => row.predicted === row.expected).length;
  const accuracy = total ? correct / total : 0;

  const confusion = Object.fromEntries(
    CLASSIFICATION_LABELS.map((expected) => [
      expected,
      Object.fromEntries(CLASSIFICATION_LABELS.map((predicted) => [predicted, 0])),
    ]),
  );
  for (const row of results) {
    confusion[row.expected][row.predicted] += 1;
  }

  const perClass = {};
  for (const label of CLASSIFICATION_LABELS) {
    let tp = 0;
    let fp = 0;
    let fn = 0;
    for (const row of results) {
      if (row.predicted === label && row.expected === label) tp += 1;
      if (row.predicted === label && row.expected !== label) fp += 1;
      if (row.expected === label && row.predicted !== label) fn += 1;
    }
    const precision = tp + fp ? tp / (tp + fp) : 0;
    const recall = tp + fn ? tp / (tp + fn) : 0;
    const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
    perClass[label] = {tp, fp, fn, precision, recall, f1};
  }

  const mismatches = results.filter((row) => row.predicted !== row.expected);
  const expectedUnclear = results.filter((row) => row.expected === 'unclear');
  const falsePositivesOnUnclear = expectedUnclear.filter((row) => row.predicted !== 'unclear');
  const abstentions = results.filter((row) => row.predicted === 'unclear').length;
  const abstentionRate = total ? abstentions / total : 0;

  return {
    total,
    correct,
    incorrect: total - correct,
    accuracy,
    perClass,
    confusion,
    mismatches,
    falsePositivesOnUnclear,
    abstentionRate,
    results,
  };
}

function formatPercent(value) {
  return `${(value * 100).toFixed(1)}%`;
}

function printReport(report) {
  console.log('Science Olympiad Lab — local classifier benchmark (synthetic cases only)');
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
  const header = ['expected\\pred', ...CLASSIFICATION_LABELS].join('\t');
  console.log(header);
  for (const expected of CLASSIFICATION_LABELS) {
    const row = [expected, ...CLASSIFICATION_LABELS.map((predicted) => confusionCell(report, expected, predicted))];
    console.log(row.join('\t'));
  }
  console.log('');
  if (report.mismatches.length) {
    console.log('Mismatches:');
    for (const row of report.mismatches) {
      console.log(`  ${row.id} [${row.stage}] expected=${row.expected} predicted=${row.predicted}`);
      console.log(`    ${JSON.stringify(row.answer)}`);
      console.log(`    (${row.category}) ${row.rationale}`);
    }
  } else {
    console.log('Mismatches: none');
  }
}

function confusionCell(report, expected, predicted) {
  return String(report.confusion[expected][predicted]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  printReport(evaluateBenchmark());
}