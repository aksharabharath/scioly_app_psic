/** Division B multiple-choice parsing and conservative AI grading resolution. */

export function normalizeChoiceText(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

/** Uncertainty that qualifies an attempted answer (anywhere in the utterance). */
const HEDGE_QUALIFIER = /\b(?:maybe|perhaps|probably|possibly|i guess|i think|could be|might be|not sure|uncertain|not completely sure|i'?m not sure|im not sure)\b/i;

/** Help / teach requests that must not use the local grading shortcut. */
export function isExplanatoryRequest(text) {
  const trimmed = text.trim();
  if (/^(?:explain|define|describe|teach me about|tell me about)\b/i.test(trimmed)) return true;
  if (/^(?:can you|could you|please)\s+(?:explain|define|teach(?: me)?(?: about)?|tell me about)\b/i.test(trimmed)) return true;
  if (/^what does\b.+?\bdo\b[?.!]*$/i.test(trimmed)) return true;
  return false;
}

export function hasAnswerHedge(text) {
  return HEDGE_QUALIFIER.test(text.trim());
}

export function isConciseLetterAnswer(text) {
  return /^(?:option |answer(?: is)? |i choose )?([abc])[.)!]?\s*$/i.test(text.trim());
}

function isChoiceNegated(input, choiceNorm) {
  if (!choiceNorm) return false;
  const escaped = choiceNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = [
    new RegExp(`\\b(?:not|never|except|without|isn't|isnt|is not|don't|dont|do not)\\s+(?:the\\s+)?${escaped}\\b`, 'i'),
    new RegExp(`\\b${escaped}\\s+(?:is\\s+)?(?:wrong|incorrect|not\\s+correct|not\\s+right|not\\s+the\\s+answer)\\b`, 'i'),
    new RegExp(`\\b(?:don't|do not)\\s+think\\s+(?:(?:that|it is)\\s+)?(?:the\\s+)?${escaped}\\b`, 'i'),
    new RegExp(`\\b(?:don't|do not)\\s+think\\s+${escaped}\\s+is\\s+(?:the\\s+)?(?:answer|correct|right)\\b`, 'i'),
  ];
  return patterns.some((pattern) => pattern.test(input));
}

const LEADING_LETTER = /^(?:option |answer(?: is)? |i choose )?([abc])(?:[.)!](?:\s|$)|\s+(?:because|since|as)\b|$)/i;

export function letterChoiceIndex(text) {
  const leading = LEADING_LETTER.exec(text.trim());
  return leading ? leading[1].toLowerCase().charCodeAt(0) - 97 : -1;
}

/** @returns {number[]} distinct choice letters (0–2) mentioned as answer labels */
export function answerLetterIndexes(text, choiceCount = 3) {
  const letters = new Set();
  const trimmed = text.trim();
  const leading = LEADING_LETTER.exec(trimmed);
  if (leading) letters.add(leading[1].toLowerCase().charCodeAt(0) - 97);
  for (const match of trimmed.matchAll(/\boption\s+([abc])\b/gi)) {
    addLetter(letters, match[1], choiceCount);
  }
  for (const match of trimmed.matchAll(/\b(?:but|actually|instead)\s+(?:option\s+)?([abc])\b/gi)) {
    addLetter(letters, match[1], choiceCount);
  }
  for (const match of trimmed.matchAll(/\bnot\s+(?:option\s+)?([abc])\b/gi)) {
    addLetter(letters, match[1], choiceCount);
  }
  return [...letters].sort((a, b) => a - b);
}

function addLetter(set, letter, choiceCount) {
  const index = letter.toLowerCase().charCodeAt(0) - 97;
  if (index >= 0 && index < choiceCount) set.add(index);
}

function choiceTextEvidence(normalized, rawLower, choices, hedged) {
  const indexes = [];
  for (let index = 0; index < choices.length; index++) {
    const choice = normalizeChoiceText(choices[index]);
    if (!choice || isChoiceNegated(rawLower, choice)) continue;
    if (normalized === choice) {
      indexes.push(index);
      continue;
    }
    if (!hedged && choice.length > 4 && ` ${normalized} `.includes(` ${choice} `)) {
      indexes.push(index);
    }
  }
  return indexes;
}

/** @returns {number[]} choice indexes with direct textual evidence in student text */
export function choiceEvidenceIndexes(text, choices) {
  const input = text.trim().toLowerCase();
  const normalized = normalizeChoiceText(input);
  const hedged = hasAnswerHedge(input);

  if (isConciseLetterAnswer(text)) {
    const letter = letterChoiceIndex(text);
    if (letter >= 0 && letter < choices.length) return [letter];
  }

  const textEvidence = choiceTextEvidence(normalized, input, choices, hedged);
  const letters = answerLetterIndexes(text, choices.length);

  if (letters.length > 1) return [];

  if (letters.length === 1) {
    if (hedged) return [];
    if (textEvidence.length === 0) return letters;
    if (textEvidence.length === 1 && textEvidence[0] === letters[0]) return letters;
    return [];
  }

  return textEvidence;
}

/**
 * Map free text to a single choice index, or -1 when ambiguous.
 * @returns {number}
 */
export function pickAnswer(text, choices) {
  if (isExplanatoryRequest(text)) return -1;
  const evidence = choiceEvidenceIndexes(text, choices);
  return evidence.length === 1 ? evidence[0] : -1;
}

/** @returns {number | null} validated model choice before evidence checks */
export function sanitizeModelChoice(parsed, choices, question) {
  if (question) return null;
  const raw = parsed?.choice;
  if (!Number.isInteger(raw) || raw < 0 || raw >= choices.length) return null;
  return raw;
}

/**
 * Local parsing wins. AI may only supply a choice index when student text
 * uniquely supports that same index (never when local parsing is ambiguous).
 * @returns {number | null}
 */
export function resolveCoachChoice(answer, choices, aiChoice) {
  const local = pickAnswer(answer, choices);
  if (local >= 0) return local;
  if (!Number.isInteger(aiChoice) || aiChoice < 0 || aiChoice >= choices.length) return null;
  if (hasAnswerHedge(answer) && !isConciseLetterAnswer(answer)) return null;
  const evidence = choiceEvidenceIndexes(answer, choices);
  if (evidence.length === 1 && evidence[0] === aiChoice) return aiChoice;
  return null;
}

/**
 * Applies coach JSON grading fields the same way as server.mjs after Fireworks.
 * @returns {{ choice: number | null, proposed: number | null }}
 */
export function interpretCoachGradingPayload({answer, choices, question, parsed}) {
  if (question) return {choice: null, proposed: null};
  const proposed = sanitizeModelChoice(parsed, choices, false);
  const choice = resolveCoachChoice(answer, choices, proposed);
  return {choice, proposed};
}