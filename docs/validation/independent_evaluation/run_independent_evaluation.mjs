#!/usr/bin/env node
/**
 * Score independent_cases_reviewed.mjs with a given classifyLocally implementation.
 * Usage: node run_independent_evaluation.mjs [path-to-grading.mjs]
 * Default: ../../../grading.mjs (improved grader at repo root)
 */
import {pathToFileURL, fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';
import {evaluateBenchmark} from '../../../scripts/grading-benchmark.mjs';
import {INDEPENDENT_CASES} from './independent_cases_reviewed.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const gradingPath = process.argv[2]
  ? resolve(process.argv[2])
  : resolve(here, '../../../grading.mjs');

const grading = await import(pathToFileURL(gradingPath).href);
const report = evaluateBenchmark(INDEPENDENT_CASES, grading.classifyLocally);

const nonUnclear = report.results.filter((r) => r.predicted !== 'unclear');
const selectiveCorrect = nonUnclear.filter((r) => r.predicted === r.expected).length;
const selectiveAccuracy = nonUnclear.length ? selectiveCorrect / nonUnclear.length : 0;
const coverage = report.total ? nonUnclear.length / report.total : 0;

console.log(JSON.stringify({
  gradingModule: gradingPath,
  total: report.total,
  correct: report.correct,
  incorrect: report.incorrect,
  accuracy: report.accuracy,
  abstentions: report.results.filter((r) => r.predicted === 'unclear').length,
  abstentionRate: report.abstentionRate,
  coverage,
  selectiveAccuracy,
  falsePositivesOnExpectedUnclear: report.falsePositivesOnUnclear.length,
  perClass: report.perClass,
  confusion: report.confusion,
  mismatches: report.mismatches.map((r) => ({
    id: r.id,
    expected: r.expected,
    predicted: r.predicted,
    answer: r.answer,
  })),
}, null, 2));