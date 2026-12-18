#!/usr/bin/env node
/**
 * Reproducible independent classifier evaluation runner.
 * Does not modify datasets or grading.mjs.
 *
 * Usage:
 *   node docs/evidence/validation/run_classifier_independent_eval.mjs
 *   node docs/evidence/validation/run_classifier_independent_eval.mjs --dataset wave2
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

/** Minimal CSV parse for evaluation sheets (quoted fields, commas inside quotes). */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let i = 0;
  let inQuotes = false;
  while (i < text.length) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (ch === ',') {
      row.push(field);
      field = '';
      i += 1;
      continue;
    }
    if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field);
      if (row.some((c) => c.length)) rows.push(row);
      row = [];
      field = '';
      i += 1;
      continue;
    }
    field += ch;
    i += 1;
  }
  row.push(field);
  if (row.some((c) => c.length)) rows.push(row);
  return rows;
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
  return {
    ...base,
    status: 'COMPLETE',
    total: report.total,
    correct: report.correct,
    incorrect: report.incorrect,
    accuracy: report.accuracy,
    abstentions: report.results.filter((r) => r.predicted === 'unclear').length,
    abstentionRate: report.abstentionRate,
    coverage: report.total ? nonUnclear.length / report.total : 0,
    selectiveAccuracy: nonUnclear.length ? selectiveCorrect / nonUnclear.length : null,
    falsePositivesOnExpectedUnclear: report.falsePositivesOnUnclear.length,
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
    `| Abstention rate (predicted unclear) | ${formatPct(payload.abstentionRate)} |`,
    `| Coverage (non-unclear predictions) | ${formatPct(payload.coverage)} |`,
    `| Selective accuracy | ${payload.selectiveAccuracy === null ? 'n/a' : formatPct(payload.selectiveAccuracy)} |`,
    `| False positives on expected unclear | ${payload.falsePositivesOnExpectedUnclear} |`,
    '',
    '## Ground-truth counts',
    '',
  );
  for (const label of CLASSIFICATION_LABELS) {
    lines.push(`- \`${label}\`: ${payload.groundTruthCounts[label] ?? 0}`);
  }
  lines.push('', '## Per-class precision / recall / F1', '', '| Class | P | R | F1 | tp | fp | fn |', '|-------|--:|--:|--:|---:|---:|---:|');
  for (const label of CLASSIFICATION_LABELS) {
    const s = payload.perClass[label];
    const p = s.tp + s.fp ? s.precision : null;
    const r = s.tp + s.fn ? s.recall : null;
    const f1 = p !== null && r !== null && p + r ? s.f1 : null;
    lines.push(
      `| ${label} | ${p === null ? 'n/a' : formatPct(p)} | ${r === null ? 'n/a' : formatPct(r)} | ${f1 === null ? 'n/a' : formatPct(f1)} | ${s.tp} | ${s.fp} | ${s.fn} |`,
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

async function main() {
  const args = process.argv.slice(2);
  const datasetArg = args.includes('--dataset')
    ? args[args.indexOf('--dataset') + 1]
    : 'wave1';
  const gradingPath = args.includes('--grading')
    ? resolve(args[args.indexOf('--grading') + 1])
    : resolve(repoRoot, 'grading.mjs');

  const grading = await import(pathToFileURL(gradingPath).href);
  const classify = grading.classifyLocally;

  let cases;
  let checksums = {};
  let frozenMeta = null;
  let datasetId;

  if (datasetArg === 'wave1') {
    datasetId = 'independent_wave1_N001_N030';
    cases = INDEPENDENT_CASES;
    checksums = Object.fromEntries(
      WAVE1_FILES.map((p) => [p.replace(`${repoRoot}/`, ''), sha256File(p)]),
    );
    frozenMeta = INDEPENDENT_REVIEW;
  } else if (datasetArg === 'wave2') {
    datasetId = 'independent_wave2_candidates';
    cases = loadWave2Csv();
    checksums = {
      [WAVE2_CSV.replace(`${repoRoot}/`, '')]: sha256File(WAVE2_CSV),
    };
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
  const jsonPath = resolve(outDir, `classifier_eval_${datasetArg}_${stamp}.json`);
  const mdPath = resolve(outDir, `classifier_eval_${datasetArg}_${stamp}.md`);
  writeFileSync(jsonPath, `${JSON.stringify(payload, null, 2)}\n`);
  writeFileSync(mdPath, `${markdownReport(payload)}\n`);

  console.log(JSON.stringify({...payload, reportJson: jsonPath, reportMarkdown: mdPath}, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});