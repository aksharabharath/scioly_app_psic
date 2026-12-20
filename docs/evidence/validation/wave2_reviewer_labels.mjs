/**
 * Wave 2 evaluation-only: join canonical candidates with external reviewer labels.
 * Not used by production grading.
 */
import {readFileSync} from 'node:fs';
import {allowedClassifications} from '../../../grading.mjs';

/** Minimal CSV parse for evaluation sheets (quoted fields, commas inside quotes). */
export function parseCsv(text) {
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

const WAVE2_ID_RE = /^I2-\d{3}$/;

export function loadWave2CandidatesFromCsv(csvText) {
  const [header, ...lines] = parseCsv(csvText);
  const idx = Object.fromEntries(header.map((name, i) => [name.trim(), i]));
  for (const col of ['case_id', 'stage', 'student_response']) {
    if (idx[col] === undefined) throw new Error(`Wave 2 candidates CSV missing column: ${col}`);
  }
  return lines.map((cols) => ({
    id: cols[idx.case_id],
    stage: cols[idx.stage],
    answer: cols[idx.student_response],
  }));
}

const REVIEWER_LABEL_SUFFIX_RE = /,(coach_review),(\d{4}-\d{2}-\d{2})$/;

/**
 * Parse reviewer label rows when rationale/notes contain unquoted commas.
 * Anchors on trailing reviewer_id and labeling_date columns.
 */
export function parseReviewerLabelLine(line) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('case_id,')) return null;
  const suffixMatch = trimmed.match(REVIEWER_LABEL_SUFFIX_RE);
  if (!suffixMatch) {
    throw new Error(`Reviewer label line missing trailing reviewer_id/date: ${trimmed.slice(0, 80)}`);
  }
  const reviewerId = suffixMatch[1];
  const labelingDate = suffixMatch[2];
  const body = trimmed.slice(0, trimmed.length - suffixMatch[0].length);
  const firstComma = body.indexOf(',');
  const secondComma = body.indexOf(',', firstComma + 1);
  const thirdComma = body.indexOf(',', secondComma + 1);
  if (firstComma < 0 || secondComma < 0 || thirdComma < 0) {
    throw new Error(`Reviewer label line missing leading fields: ${trimmed.slice(0, 80)}`);
  }
  const id = body.slice(0, firstComma);
  const stage = body.slice(firstComma + 1, secondComma);
  const expected = body.slice(secondComma + 1, thirdComma).trim();
  const middle = body.slice(thirdComma + 1);
  let rationale;
  let uncertaintyNotes;
  const dotComma = middle.indexOf('.,');
  if (dotComma >= 0) {
    rationale = middle.slice(0, dotComma + 1).trim();
    uncertaintyNotes = middle.slice(dotComma + 2).replace(/,$/, '').trim();
  } else if (middle.endsWith(',')) {
    rationale = middle.slice(0, -1).trim();
    uncertaintyNotes = '';
  } else {
    rationale = middle.trim();
    uncertaintyNotes = '';
  }
  return {
    id,
    stage,
    expected,
    rationale,
    uncertaintyNotes,
    reviewerId,
    labelingDate,
  };
}

export function loadReviewerLabelRowsFromCsv(csvText) {
  const rows = [];
  for (const line of csvText.split(/\r?\n/)) {
    const row = parseReviewerLabelLine(line);
    if (row) rows.push(row);
  }
  return rows;
}

export class Wave2LabelJoinError extends Error {
  constructor(issues) {
    super(issues.join('; '));
    this.name = 'Wave2LabelJoinError';
    this.issues = issues;
  }
}

/**
 * @param {ReturnType<loadWave2CandidatesFromCsv>} candidates
 * @param {ReturnType<loadReviewerLabelRowsFromCsv>} labelRows
 */
export function mergeWave2WithReviewerLabels(candidates, labelRows) {
  const issues = [];

  if (candidates.length !== 35) issues.push(`expected 35 candidate rows, got ${candidates.length}`);
  if (labelRows.length !== 35) issues.push(`expected 35 label rows, got ${labelRows.length}`);

  const candById = new Map(candidates.map((c) => [c.id, c]));
  const labelById = new Map();
  for (const row of labelRows) {
    if (labelById.has(row.id)) issues.push(`duplicate label case_id ${row.id}`);
    else labelById.set(row.id, row);
  }

  for (let n = 1; n <= 35; n += 1) {
    const id = `I2-${String(n).padStart(3, '0')}`;
    if (!candById.has(id)) issues.push(`missing candidate ${id}`);
    if (!labelById.has(id)) issues.push(`missing label ${id}`);
  }

  for (const id of labelById.keys()) {
    if (!WAVE2_ID_RE.test(id) || !candById.has(id)) issues.push(`unexpected label case_id ${id}`);
  }

  const reviewerIds = new Set(labelRows.map((r) => r.reviewerId).filter(Boolean));
  const labelingDates = new Set(labelRows.map((r) => r.labelingDate).filter(Boolean));
  if (reviewerIds.size !== 1) issues.push(`reviewer_id must be consistent, got ${[...reviewerIds].join(', ')}`);
  if (labelingDates.size !== 1) issues.push(`labeling_date must be consistent, got ${[...labelingDates].join(', ')}`);

  for (const row of labelRows) {
    if (!row.expected) issues.push(`${row.id}: empty expected_classification`);
    if (!row.rationale) issues.push(`${row.id}: empty rationale`);
    if (!row.reviewerId || !row.labelingDate) issues.push(`${row.id}: missing reviewer_id or labeling_date`);

    const cand = candById.get(row.id);
    if (cand && cand.stage !== row.stage) {
      issues.push(`${row.id}: stage mismatch canonical=${cand.stage} label=${row.stage}`);
    }
    if (row.expected) {
      const allowed = allowedClassifications(row.stage);
      if (!allowed.includes(row.expected)) {
        issues.push(`${row.id}: label ${row.expected} not allowed for stage ${row.stage}`);
      }
    }
  }

  if (issues.length) throw new Wave2LabelJoinError(issues);

  const merged = [];
  for (let n = 1; n <= 35; n += 1) {
    const id = `I2-${String(n).padStart(3, '0')}`;
    const cand = candById.get(id);
    const lab = labelById.get(id);
    merged.push({
      id,
      stage: cand.stage,
      answer: cand.answer,
      expected: lab.expected,
      rationale: lab.rationale,
      reviewerId: lab.reviewerId,
      labelingDate: lab.labelingDate,
      labelingStatus: 'reviewer_locked',
      uncertaintyNotes: lab.uncertaintyNotes,
    });
  }
  return merged;
}

export function loadAndMergeWave2ReviewerLabels(candidateCsvPath, labelCsvPath) {
  const candidates = loadWave2CandidatesFromCsv(readFileSync(candidateCsvPath, 'utf8'));
  const labels = loadReviewerLabelRowsFromCsv(readFileSync(labelCsvPath, 'utf8'));
  return mergeWave2WithReviewerLabels(candidates, labels);
}