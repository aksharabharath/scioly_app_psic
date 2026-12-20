const USES_CURRENT_PATTERNS = [
  /\b(?:use|uses|used|using)\s+up\s+(?:(?:some|a\s+bit|a\s+portion)\s+(?:of\s+)?(?:the\s+)?)?current\b/i,
  /\b(?:current|electricity)\s+(?:is\s+)?(?:used|consumed|lost)\s+(?:up\s+)?(?:by|in|at|after|passing\s+through|going\s+through)\s+(?:the\s+)?(?:resistor|bulb|component)\b/i,
  /\b(?:electricity|current)\s+gets?\s+used\s+up\b/i,
  /\bgets?\s+used\s+up\s+(?:passing\s+through|going\s+through|in)\s+(?:the\s+)?(?:resistor|bulb|component)\b/i,
  /\b(?:less|lower|weaker|decreased?)\s+current\s+(?:after|past|on\s+the\s+other\s+side\s+of)\s+(?:the\s+)?(?:resistor|bulb|component)\b/i,
  /\bcurrent\s+is\s+(?:less|lower|weaker)\s+(?:after|past|on\s+the\s+other\s+side\s+of)\s+(?:the\s+)?(?:resistor|bulb|component)\b/i,
  /\b(?:resistor|bulb|component)\s+(?:uses|takes|uses\s+up|consumes|eats?)\s+(?:some\s+of\s+)?(?:the\s+)?current\b/i,
];

/** Requires an explicit claim that current is greater/stronger near the battery — not position alone. */
const NEAR_BATTERY_PATTERNS = [
  /\b(?:more|higher|stronger|greater)\s+current\s+(?:is\s+)?(?:near|closer\s+to|at|before)\s+(?:the\s+)?(?:battery|resistor|component)\b/i,
  /\bcurrent\s+is\s+(?:higher|greater|stronger)\s+(?:near|closer\s+to|at|before)\s+(?:the\s+)?(?:battery|resistor|component)\b/i,
  /\b(?:current\s+)?(?:starts|is\s+stronger|is\s+greater)\s+(?:at|near)\s+(?:the\s+)?battery\b/i,
  /\b(?:greater|higher|stronger)\s+(?:at|near)\s+(?:the\s+)?battery\b/i,
  /\b(?:because|since)\s+(?:it\s+is\s+)?(?:closer|nearer)\s+to\s+(?:the\s+)?battery\b/i,
  /\b(?:because|since)\s+(?:it\s+is\s+)?(?:before|ahead\s+of)\s+(?:the\s+)?(?:resistor|component)\b/i,
];

const SAME_PATH_PATTERNS = [
  /\b(?:same|equal)\s+(?:current|amps|amperage)\b/i,
  /\b(?:same|equal)\s+(?:at\s+)?(?:both\s+)?(?:points|meters|A\s+and\s+B)\b/i,
  /\b(?:the\s+)?current\s+is\s+(?:the\s+)?same\b/i,
  /\b(?:current\s+is\s+)?(?:the\s+)?same\s+(?:at\s+both|everywhere|throughout|all\s+the\s+way)\b/i,
  /\b(?:current|amps?|amperage)\s+(?:stays|remains)\s+(?:the\s+)?(?:same|identical)\b/i,
  /\bboth\s+meters?\s+(?:match|agree|read\s+the\s+same)\b/i,
];

const NO_CURRENT_PATTERNS = [
  /\bno\s+current\b/i,
  /\b(?:neither|no)\b.{0,30}\b(?:point|meter|A|B)\b.{0,20}\b(?:has|have|gets?)\s+(?:any\s+)?current\b/i,
  /\bzero\s+current\b/i,
  /\b(?:current|it)\s+(?:stops?|stopped)\s+(?:to\s+)?flow(?:ing)?\b/i,
  /\b(?:current|it)\s+(?:cannot|can't|won't|doesn't)\s+(?:flow|move|go)\b/i,
  /\b(?:nothing|none)\s+(?:flows?|moves?)\b/i,
  /\b0\s*(?:a|amp|amps|amperes?)\b/i,
];

const OPEN_PATH_PATTERNS = [
  /\b(?:open|broken|incomplete|interrupted)\s+(?:circuit|path|loop)\b/i,
  /\b(?:open|broken)\s+(?:switch|gap)\b/i,
  /\b(?:circuit|path|loop)\b.{0,35}\b(?:open|broken|incomplete|interrupted)\b/i,
  /\b(?:path|loop)\s+is\s+(?:open|broken|incomplete|interrupted)\b/i,
  /\b(?:switch|gap|break)\b.{0,25}\b(?:open|broken|incomplete)\b/i,
  /\b(?:no|not\s+a|without\s+a?)\s+(?:complete|closed|continuous)\s+(?:path|loop|circuit)\b/i,
];

const SERIES_PATH_REASON_PATTERNS = [
  /\b(?:one|single)\s+(?:(?:closed|continuous|complete|unbroken)\s+)?(?:path|loop)\b/i,
  /\b(?:no|without)\s+(?:any\s+)?branches?\b/i,
];

const NO_SPLIT_PATTERNS = [
  /\bcurrent\b.{0,28}\b(?:cannot|can't|doesn't|does\s+not|won't)\s+split\b/i,
  /\b(?:cannot|can't|doesn't|does\s+not|won't)\s+split\s+(?:up\s+)?(?:the\s+)?current\b/i,
];

const NEGATION_BEFORE_CLAIM = /\b(?:not|never|doesn't|doesnt|does\s+not|don't|dont|do\s+not|isn't|isnt|is\s+not|cannot|can't|won't|will\s+not)\b(?!\s+only)(?:\s+\w+){0,4}\s*$/i;

function matchesAny(patterns, text) {
  return patterns.some((pattern) => {
    const globalPattern = new RegExp(pattern.source, `${pattern.flags.replace("g", "")}g`);
    for (const match of text.matchAll(globalPattern)) {
      const sentenceStart = Math.max(
        text.lastIndexOf(".", match.index),
        text.lastIndexOf("!", match.index),
        text.lastIndexOf("?", match.index),
        text.lastIndexOf(";", match.index),
        text.lastIndexOf("\n", match.index),
      ) + 1;
      if (!NEGATION_BEFORE_CLAIM.test(text.slice(sentenceStart, match.index))) return true;
    }
    return false;
  });
}

export function classifyLocally(stage, answer) {
  const text = answer.trim().toLowerCase().replace(/['‘]/g, "'");
  if (!text || stage === "explore") return "unclear";

  if (stage === "open") {
    const recognizesNoCurrent = matchesAny(NO_CURRENT_PATTERNS, text);
    const explainsOpenPath = matchesAny(OPEN_PATH_PATTERNS, text);
    return recognizesNoCurrent && explainsOpenPath ? "open-no-current" : "unclear";
  }

  const usesCurrent = matchesAny(USES_CURRENT_PATTERNS, text);
  const nearBattery = matchesAny(NEAR_BATTERY_PATTERNS, text);
  const samePath = matchesAny(SAME_PATH_PATTERNS, text);
  const currentCannotSplit = matchesAny(NO_SPLIT_PATTERNS, text);

  // Conflicting evidence is left for a follow-up rather than guessed at.
  if ([usesCurrent, nearBattery, samePath].filter(Boolean).length > 1) return "unclear";
  if (usesCurrent) return "uses-current";
  if (nearBattery) return "near-battery";
  if (stage === "transfer") {
    const oneSeriesPath = matchesAny(SERIES_PATH_REASON_PATTERNS, text);
    return (samePath && oneSeriesPath) || currentCannotSplit ? "same-path" : "unclear";
  }
  return samePath || currentCannotSplit ? "same-path" : "unclear";
}

export function allowedClassifications(stage) {
  if (stage === "open") return ["open-no-current", "unclear"];
  if (stage === "explore") return ["unclear"];
  return ["uses-current", "near-battery", "same-path", "unclear"];
}