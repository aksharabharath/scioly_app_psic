#!/usr/bin/env node
/**
 * Reproducible independent classifier evaluation runner.
 * Does not modify datasets or grading.mjs.
 *
 * Usage:
 *   node docs/evidence/validation/run_classifier_independent_eval.mjs
 *   node docs/evidence/validation/run_classifier_independent_eval.mjs --dataset wave2
 *   node docs/evidence/validation/run_classifier_independent_eval.mjs --dataset wave2 --labels /path/to/locked.csv --report-suffix reviewer_labels_locked
 *   node docs/evidence/validation/run_classifier_independent_eval.mjs --grading /path/to/grading.mjs
 */
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {execSync} from 'node:child_process';
import {evaluateBenchmark} from '../../../scripts/grading-benchmark.mjs';
import {CLASSIFICATION_LABELS} from '../../../scripts/grading-benchmark-cases.mjs';
import {INDEPENDENT_CASES, INDEPENDENT_REVIEW} from '../../validation/independent_evaluation/independent_cases_reviewed.mjs';
import {
  parseCsv,
  loadAndMergeWave2ReviewerLabels,
} from './wave2_reviewer_labels.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '../../..');

const WAVE1_FILES = [
  resolve(repoRoot, 'docs/validation/independent_evaluation/reviewer_labels_final_2026-12-20.csv'),
  resolve(repoRoot, 'docs/validation/independent_evaluation/independent_cases_reviewed.mjs'),
];
const WAVE2_CSV = resolve(here, 'independent_eval_wave2_candidates.csv');

function sha256File(path) {
  const body = readFileSync(path);
  return createHash('sha256').update(body).digest('hex');
}

function gitHead() {
  try {
    return execSync('git rev-parse HEAD', {cwd: repoRoot, encoding: 'utf8'}).trim();
  } catch {
    return 'unknown';
  }
}

function loadWave2Csv() {
  const raw = readFileSync(WAVE2_CSV, 'utf8');
  const [header, ...lines] = parseCsv(raw);
  const idx = Object.fromEntries(header.map((name, i) => [name.trim(), i]));
  return lines.map((cols) => ({
    id: cols[idx.case_id],
    stage: cols[idx.stage],
    answer: cols[idx.student_response],
    expected: (cols[idx.expected_classification] || '').trim() || null,
    labelingStatus: (cols[idx.labeling_status] || '').trim(),
    rationale: cols[idx.rationale] || '',
    reviewerId: cols[idx.reviewer_id] || '',
  }));
}

function perClassCounts(cases) {
  const counts = Object.fromEntries(CLASSIFICATION_LABELS.map((l) => [l, 0]));
  for (const row of cases) {
    if (row.expected) counts[row.expected] += 1;
  }
  return counts;
}

function formatPct(n) {
  return `${(n * 100).toFixed(1)}%`;
}

/** Macro F1 averaged over classes with ground-truth support (tp + fn > 0). */
function macroF1(perClass) {
  const withSupport = CLASSIFICATION_LABELS.filter((label) => perClass[label].tp + perClass[label].fn > 0);
  if (!withSupport.length) return null;
  return withSupport.reduce((sum, label) => sum + perClass[label].f1, 0) / withSupport.length;
}

function byStageMetrics(results) {
  const stages = ['predict', 'transfer', 'open', 'explore'];
  const out = {};
  for (const stage of stages) {
    const subset = results.filter((r) => r.stage === stage);
    if (!subset.length) continue;
    const correct = subset.filter((r) => r.predicted === r.expected).length;
    const abstentions = subset.filter((r) => r.predicted === 'unclear').length;
    out[stage] = {
      cases: subset.length,
      correct,
      accuracy: correct / subset.length,
      abstentions,
      abstentionRate: abstentions / subset.length,
    };
  }
  return out;
}

function alwaysUnclearBaseline(labeled) {
  const correct = labeled.filter((c) => c.expected === 'unclear').length;
  const total = labeled.length;
  return {correct, total, accuracy: total ? correct / total : 0};
}

function buildReport({datasetId, cases, classify, gradingPath, checksums, frozenMeta}) {
  const labeled = cases.filter((c) => c.expected);
  const pending = cases.length - labeled.length;
  const base = {
    datasetId,
    evaluationDate: new Date().toISOString().slice(0, 10),
    gitHead: gitHead(),
    gradingModule: gradingPath,
    frozenChecksums: checksums,
    frozenMeta,
    totalCases: cases.length,
    labeledCases: labeled.length,
    pendingLabels: pending,
    groundTruthCounts: labeled.length ? perClassCounts(labeled) : null,
  };

  if (!labeled.length) {
    return {
      ...base,
      status: 'PENDING_INDEPENDENT_LABELING',
      message: 'No verified ground-truth labels; accuracy metrics withheld.',
    };
  }

  const report = evaluateBenchmark(labeled, classify);
  const nonUnclear = report.results.filter((r) => r.predicted !== 'unclear');
  const selectiveCorrect = nonUnclear.filter((r) => r.predicted === r.expected).length;
  const baselineUnclear = alwaysUnclearBaseline(labeled);
  return {
    ...base,
    status: 'COMPLETE',
    total: report.total,
    correct: report.correct,
    incorrect: report.incorrect,
    accuracy: report.accuracy,
    macroF1: macroF1(report.perClass),
    abstentions: report.results.filter((r) => r.predicted === 'unclear').length,
    abstentionRate: report.abstentionRate,
    coverage: report.total ? nonUnclear.length / report.total : 0,
    selectiveAccuracy: nonUnclear.length ? selectiveCorrect / nonUnclear.length : null,
    falsePositivesOnExpectedUnclear: report.falsePositivesOnUnclear.length,
    baselineAlwaysUnclear: baselineUnclear,
    byStage: byStageMetrics(report.results),
    perClass: report.perClass,
    confusion: report.confusion,
    mismatches: report.mismatches.map((r) => ({
      id: r.id,
      stage: r.stage,
      expected: r.expected,
      predicted: r.predicted,
      answer: r.answer,
    })),
    results: report.results.map((r) => ({
      id: r.id,
      stage: r.stage,
      expected: r.expected,
      predicted: r.predicted,
    })),
  };
}

function markdownReport(payload) {
  const lines = [
    '# Classifier independent evaluation run',
    '',
    `**Dataset:** ${payload.datasetId}`,
    `**Status:** ${payload.status}`,
    `**Date:** ${payload.evaluationDate}`,
    `**Git HEAD:** \`${payload.gitHead}\``,
    `**Classifier:** \`${payload.gradingModule}\``,
    '',
    '## Frozen dataset checksums (SHA-256)',
    '',
  ];
  for (const [file, hash] of Object.entries(payload.frozenChecksums || {})) {
    lines.push(`- \`${file}\`: \`${hash}\``);
  }
  if (payload.frozenMeta) {
    lines.push('', `**Label lock metadata:** ${JSON.stringify(payload.frozenMeta)}`);
  }
  lines.push('');
  if (payload.status === 'PENDING_INDEPENDENT_LABELING') {
    lines.push(payload.message);
    lines.push('', `Cases in file: **${payload.totalCases}**; labeled: **${payload.labeledCases}**.`);
    return lines.join('\n');
  }
  lines.push(
    '## Summary',
    '',
    `| Metric | Value |`,
    `|--------|------:|`,
    `| Labeled cases | ${payload.total} |`,
    `| Exact-label accuracy | ${payload.correct}/${payload.total} (${formatPct(payload.accuracy)}) |`,
    `| Macro F1 | ${payload.macroF1 === null ? 'n/a' : formatPct(payload.macroF1)} |`,
    `| Abstention rate (predicted unclear) | ${formatPct(payload.abstentionRate)} |`,
    `| Coverage (non-unclear predictions) | ${formatPct(payload.coverage)} |`,
    `| Selective accuracy | ${payload.selectiveAccuracy === null ? 'n/a' : formatPct(payload.selectiveAccuracy)} |`,
    `| False positives on expected unclear | ${payload.falsePositivesOnExpectedUnclear} |`,
    `| Always-unclear baseline accuracy | ${payload.baselineAlwaysUnclear.correct}/${payload.baselineAlwaysUnclear.total} (${formatPct(payload.baselineAlwaysUnclear.accuracy)}) |`,
    '',
    '## By stage',
    '',
    '| Stage | Cases | Correct | Accuracy | Abstention rate |',
    '|-------|------:|--------:|---------:|----------------:|',
  );
  for (const [stage, stats] of Object.entries(payload.byStage || {})) {
    lines.push(
      `| ${stage} | ${stats.cases} | ${stats.correct} | ${formatPct(stats.accuracy)} | ${formatPct(stats.abstentionRate)} |`,
    );
  }
  lines.push(
    '',
    '## Ground-truth counts',
    '',
  );
  for (const label of CLASSIFICATION_LABELS) {
    lines.push(`- \`${label}\`: ${payload.groundTruthCounts[label] ?? 0}`);
  }
  lines.push('', '## Per-class precision / recall / F1', '', '| Class | P | R | F1 | tp | fp | fn | support |', '|-------|--:|--:|--:|---:|---:|---:|--------:|');
  for (const label of CLASSIFICATION_LABELS) {
    const s = payload.perClass[label];
    const p = s.tp + s.fp ? s.precision : null;
    const r = s.tp + s.fn ? s.recall : null;
    const f1 = p !== null && r !== null && p + r ? s.f1 : null;
    const support = s.tp + s.fn;
    lines.push(
      `| ${label} | ${p === null ? 'n/a' : formatPct(p)} | ${r === null ? 'n/a' : formatPct(r)} | ${f1 === null ? 'n/a' : formatPct(f1)} | ${s.tp} | ${s.fp} | ${s.fn} | ${support} |`,
    );
  }
  lines.push('', '## Confusion matrix (rows = expected, cols = predicted)', '');
  lines.push(['expected \\\\ pred', ...CLASSIFICATION_LABELS].join(' | '));
  lines.push(['---', ...CLASSIFICATION_LABELS.map(() => '---')].join(' | '));
  for (const expected of CLASSIFICATION_LABELS) {
    lines.push([expected, ...CLASSIFICATION_LABELS.map((p) => String(payload.confusion[expected][p]))].join(' | '));
  }
  if (payload.mismatches.length) {
    lines.push('', '## Mismatches', '');
    for (const m of payload.mismatches) {
      lines.push(`- **${m.id}** [${m.stage}]: expected \`${m.expected}\`, predicted \`${m.predicted}\``);
      lines.push(`  - ${JSON.stringify(m.answer)}`);
    }
  } else {
    lines.push('', '## Mismatches', '', 'None.');
  }
  lines.push(
    '',
    '---',
    '',
    '_Automated run against reviewer labels. Not classroom validation._',
  );
  return lines.join('\n');
}

function argValue(args, flag) {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : null;
}

async function main() {
  const args = process.argv.slice(2);
  const datasetArg = argValue(args, '--dataset') ?? 'wave1';
  const labelsPath = argValue(args, '--labels');
  const reportSuffix = argValue(args, '--report-suffix');
  const gradingPath = argValue(args, '--grading')
    ? resolve(argValue(args, '--grading'))
    : resolve(repoRoot, 'grading.mjs');

  const grading = await import(pathToFileURL(gradingPath).href);
  const classify = grading.classifyLocally;

  let cases;
  let checksums = {};
  let frozenMeta = null;
  let datasetId;

  if (datasetArg === 'wave1') {
    if (labelsPath) {
      console.error('--labels is only supported with --dataset wave2');
      process.exit(1);
    }
    datasetId = 'independent_wave1_N001_N030';
    cases = INDEPENDENT_CASES;
    checksums = Object.fromEntries(
      WAVE1_FILES.map((p) => [p.replace(`${repoRoot}/`, ''), sha256File(p)]),
    );
    frozenMeta = INDEPENDENT_REVIEW;
  } else if (datasetArg === 'wave2') {
    checksums = {
      [WAVE2_CSV.replace(`${repoRoot}/`, '')]: sha256File(WAVE2_CSV),
    };
    if (labelsPath) {
      const resolvedLabels = resolve(labelsPath);
      cases = loadAndMergeWave2ReviewerLabels(WAVE2_CSV, resolvedLabels);
      const relLabel =
        resolvedLabels.startsWith(repoRoot)
          ? resolvedLabels.replace(`${repoRoot}/`, '')
          : resolvedLabels;
      checksums[relLabel] = sha256File(resolvedLabels);
      datasetId = 'independent_wave2_I2_001_I2_035_reviewer_locked';
      frozenMeta = {
        reviewerId: cases[0].reviewerId,
        labelingDate: cases[0].labelingDate,
        reviewerCount: 1,
        labelFile: relLabel,
        labelFileChecksum: checksums[relLabel],
        joinMethod: 'case_id',
      };
    } else {
      datasetId = 'independent_wave2_candidates';
      cases = loadWave2Csv();
    }
  } else {
    console.error(`Unknown dataset: ${datasetArg}`);
    process.exit(1);
  }

  const payload = buildReport({
    datasetId,
    cases,
    classify,
    gradingPath,
    checksums,
    frozenMeta,
  });

  const outDir = resolve(here, 'results');
  mkdirSync(outDir, {recursive: true});
  const stamp = payload.evaluationDate;
  const baseName = reportSuffix
    ? `classifier_eval_${datasetArg}_${stamp}_${reportSuffix}`
    : `classifier_eval_${datasetArg}_${stamp}`;
  const jsonPath = resolve(outDir, `${baseName}.json`);
  const mdPath = resolve(outDir, `${baseName}.md`);
  writeFileSync(jsonPath, `${JSON.stringify(payload, null, 2)}\n`);
  writeFileSync(mdPath, `${markdownReport(payload)}\n`);

  console.log(JSON.stringify({...payload, reportJson: jsonPath, reportMarkdown: mdPath}, null, 2));
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);

if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}