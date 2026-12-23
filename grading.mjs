const USES_CURRENT_PATTERNS = [
  /\b(?:use|uses|used|using)\s+up\s+(?:(?:some|a\s+bit|a\s+portion)\s+(?:of\s+)?(?:the\s+)?)?current\b/i,
  /\b(?:current|electricity)\s+(?:is\s+)?(?:used|consumed|lost)\s+(?:up\s+)?(?:by|in|at|after|passing\s+through|going\s+through)\s+(?:the\s+)?(?:resistor|bulb|component)\b/i,
  /\b(?:electricity|current)\s+gets?\s+used\s+up\b/i,
  /\bgets?\s+used\s+up\s+(?:passing\s+through|going\s+through|in)\s+(?:the\s+)?(?:resistor|bulb|component)\b/i,
  /\b(?:less|lower|weaker|decreased?)\s+current\s+(?:after|past|on\s+the\s+other\s+side\s+of)\s+(?:the\s+)?(?:resistor|bulb|component)\b/i,
  /\bcurrent\s+is\s+(?:less|lower|weaker)\s+(?:after|past|on\s+the\s+other\s+side\s+of)\s+(?:the\s+)?(?:resistor|bulb|component)\b/i,
  /\b(?:resistor|bulb|component|lamp)\s+(?:uses|takes|uses\s+up|consumes|eats?)\s+(?:some\s+of\s+)?(?:the\s+)?(?:current|amperage)\b/i,
  /\b(?:some\s+of\s+)?(?:the\s+)?charge\s+gets?\s+used\b/i,
  /\bcharge\s+gets?\s+used\s+in\s+(?:the\s+)?(?:lamp|bulb|resistor|component)\b/i,
  /\b(?:drains?|draws?)\s+(?:the\s+)?current\b/i,
  /\b(?:lamp|bulb|resistor|component).{0,24}drains?\s+current\b/i,
  /\bsoaks?\s+up\s+(?:some\s+)?(?:amperage|current)\b/i,
  /\b(?:\w+\s+)?hogs?\s+(?:the\s+)?current\b/i,
  /\beach\s+part\s+grabs?\s+(?:a\s+)?(?:slice|bit)\b.{0,45}\bthins?\b/i,
  /\bsecond\s+meter\s+has\s+to\s+show\s+less\b/i,
];

/** Requires an explicit claim that current is greater/stronger near the battery — not position alone. */
const NEAR_BATTERY_PATTERNS = [
  /\b(?:more|higher|stronger|greater)\s+current\s+(?:is\s+)?(?:near|closer\s+to|at|before)\s+(?:the\s+)?(?:battery|resistor|component)\b/i,
  /\bcurrent\s+is\s+(?:higher|greater|stronger)\s+(?:near|closer\s+to|at|before)\s+(?:the\s+)?(?:battery|resistor|component)\b/i,
  /\b(?:current\s+)?(?:starts|is\s+stronger|is\s+greater)\s+(?:at|near)\s+(?:the\s+)?battery\b/i,
  /\b(?:greater|higher|stronger)\s+(?:at|near)\s+(?:the\s+)?battery\b/i,
  /\b(?:because|since)\s+(?:it\s+is\s+)?(?:closer|nearer)\s+to\s+(?:the\s+)?battery\b/i,
  /\b(?:because|since)\s+(?:it\s+is\s+)?(?:before|ahead\s+of)\s+(?:the\s+)?(?:resistor|component)\b/i,
  /\b(?:read|reads?)\s+hotter\s+than\s+(?:after\s+)?(?:the\s+)?load\b/i,
  /\bhotter\s+than\s+after\s+(?:the\s+)?load\b/i,
  /\bupstream\b.{0,45}\bmore\s+amps?\s+than\b/i,
  /\bahead\s+of\s+(?:the\s+)?resistor\b.{0,55}\b(?:bigger|greater|higher|more)\b/i,
  /\b(?:bigger|greater|higher|more)\s+(?:value)?\b.{0,40}\bahead\s+of\s+(?:the\s+)?resistor\b/i,
];

const SAME_PATH_PATTERNS = [
  /\b(?:same|equal)\s+(?:current|amps|amperage)\b/i,
  /\b(?:same|equal)\s+(?:at\s+)?(?:both\s+)?(?:points|meters|A\s+and\s+B)\b/i,
  /\b(?:the\s+)?current\s+is\s+(?:the\s+)?same\b/i,
  /\b(?:current\s+is\s+)?(?:the\s+)?same\s+(?:at\s+both|everywhere|throughout|all\s+the\s+way)\b/i,
  /\b(?:current|amps?|amperage)\s+(?:stays|remains)\s+(?:the\s+)?(?:same|identical)\b/i,
  /\bboth\s+(?:meters?|gauges?)\s+(?:match|agree|read\s+the\s+same)\b/i,
  /\b(?:both\s+)?meters?\s+tie\b/i,
  /\b(?:shares?|sharing)\s+a\s+single\s+current\s+value\b/i,
  /\bboth\s+sides\s+show\s+(?:the\s+)?same\s+amps?\b/i,
  /\bequal\s+all\s+around\b/i,
  /\bidentical\s+amps?\b/i,
  /\b(?:amps?|amperage|current)\s+(?:is\s+)?identical\s+(?:all\s+around|everywhere)\b/i,
  /\b(?:shares?|sharing)\s+one\s+current\s+value\b/i,
  /\b(?:one|single)\s+current\s+value\s+everywhere\b/i,
  /\b(?:readings?|amperage|amps?|gauges?).{0,35}lines?\s+up\b/i,
  /\blines?\s+up\s+on\s+both\s+(?:gauges?|meters?)\b/i,
  /\bstays?\s+even\b/i,
  /\bevenly\s+spread\b/i,
  /\bnot\s+stronger\s+at\s+A\b.{0,50}\bnot\s+stronger\s+at\s+B\b/i,
  /\bequal\s+at\s+A\s+(?:and|nd)\s+B\b/i,
  /\bcurrent\s+is\s+equal\s+at\s+A\b/i,
];

const NO_CURRENT_PATTERNS = [
  /\bno\s+current\b/i,
  /\b(?:neither|no)\b.{0,30}\b(?:point|meter|A|B)\b.{0,20}\b(?:has|have|gets?)\s+(?:any\s+)?current\b/i,
  /\bzero\s+current\b/i,
  /\b(?:current|it)\s+(?:stops?|stopped)\s+(?:to\s+)?flow(?:ing)?\b/i,
  /\b(?:current|it)\s+(?:cannot|can't|won't|doesn't)\s+(?:flow|move|go)\b/i,
  /\b(?:nothing|none)\s+(?:flows?|moves?)\b/i,
  /\bno\s+electrons?\s+flow\b/i,
  /\b(?:flow|current)\s+ceases?\b/i,
  /\b0\s*(?:a|amp|amps|amperes?)\b/i,
  /\bzero\s+amps?\b/i,
  /\b(?:ammeters?|meters?|gauges?)\s+flatlines?\b/i,
  /\bnothing\s+circulates\b/i,
  /\bno\s+movement\s+of\s+charge\b/i,
  /\bno\s+flow\b.{0,35}\b(?:hits?|reach|either)\b/i,
  /\bstops?\s+charges?\s+from\s+circulating\b/i,
  /\bneither\s+probe\b.{0,40}\b(?:sees?|gets?|has|have)\s+(?:any\s+)?(?:flow|current)\b/i,
  /\bno\s+steady\s+current\b/i,
];

const OPEN_PATH_PATTERNS = [
  /\b(?:open|broken|incomplete|interrupted)\s+(?:circuit|path|loop)\b/i,
  /\b(?:open|broken)\s+(?:switch|gap)\b/i,
  /\b(?:circuit|path|loop)\b.{0,35}\b(?:open|broken|incomplete|interrupted)\b/i,
  /\b(?:path|loop)\s+is\s+(?:open|broken|incomplete|interrupted)\b/i,
  /\b(?:switch|gap|break)\b.{0,25}\b(?:open|broken|incomplete)\b/i,
  /\b(?:no|not\s+a|without\s+a?)\s+(?:complete|closed|continuous)\s+(?:path|loop|circuit)\b/i,
  /\b(?:circuit|path|loop)\s+opens?\b/i,
  /\bopens?\s+at\s+(?:the\s+)?switch\b/i,
  /\bbroken\s+loop\b/i,
  /\bloop\s+cut\b/i,
  /\bpathway\s+isn'?t\s+complete\b/i,
  /\bpathway\s+is\s+incomplete\b/i,
  /\bgap\s+in\s+(?:the\s+)?switch\b/i,
  /\bgap\s+at\s+(?:the\s+)?switch\b/i,
  /\bno\s+complete\s+pathway\b/i,
  /\b(?:not\s+a|without\s+a?)\s+complete\s+pathway\b/i,
];

const SERIES_PATH_REASON_PATTERNS = [
  /\b(?:one|single)\s+(?:(?:closed|continuous|complete|unbroken)\s+)?(?:path|loop)\b/i,
  /\b(?:no|without)\s+(?:any\s+)?branches?\b/i,
  /\bnothing\s+branches?\s+off\b/i,
  /\bnothing\s+forks?\s+off\b/i,
  /\bno\s+splits?\b/i,
  /\b(?:current|charge)\s+(?:cannot|can't|doesn't|does\s+not|won't)\s+peel\s+off\b/i,
  /\b(?:cannot|can't|doesn't|does\s+not|won't)\s+peel\s+off\s+sideways\b/i,
  /\bone\s+route\b/i,
  /\bone\s+string\s+of\s+components\b/i,
  /\bno\s+junctions\b/i,
];

const NO_SPLIT_PATTERNS = [
  /\bcurrent\b.{0,28}\b(?:cannot|can't|doesn't|does\s+not|won't)\s+split\b/i,
  /\b(?:cannot|can't|doesn't|does\s+not|won't)\s+split\s+(?:up\s+)?(?:the\s+)?current\b/i,
  /\bcurrent\b.{0,28}\b(?:cannot|can't|doesn't|does\s+not|won't)\s+fork\b/i,
  /\b(?:cannot|can't|doesn't|does\s+not|won't)\s+fork\b.{0,24}\b(?:the\s+)?current\b/i,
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

function normalizeStudentText(answer) {
  return answer
    .trim()
    .toLowerCase()
    .replace(/['‘]/g, "'")
    .replace(/\bequel\b/g, "equal")
    .replace(/\bcurent\b/g, "current");
}

/** Open stage: explicit no-current cues paired with a nonzero meter reading (e.g. "but still read 0.4 amps"). */
function openStageContradictoryCurrentReadings(text) {
  if (!matchesAny(NO_CURRENT_PATTERNS, text)) return false;
  const reading = text.match(
    /\b(?:read|reads|show|shows|display|displays)\b[^.]{0,40}\b(\d+(?:\.\d+)?)\s*(?:m?amps?|m?a|amperes?)\b/i,
  );
  if (!reading) return false;
  const value = Number.parseFloat(reading[1]);
  return Number.isFinite(value) && value > 0;
}

/** Predict only: "it's the same" plus explicit series-path reasoning (not a bare vague sameness). */
function predictSamePathFromSeriesContext(text) {
  return (
    /\b(?:its?|it\s+is)\s+the\s+same\b/i.test(text) &&
    matchesAny(SERIES_PATH_REASON_PATTERNS, text)
  );
}

const CORRECTION_PIVOT = /\b(?:,\s*)?but\s+actually\b/i;

function hasResolvedCorrection(text) {
  return (
    CORRECTION_PIVOT.test(text) ||
    (/\b(?:i\s+)?used\s+to\s+think\b/i.test(text) && /\bbut\s+actually\b/i.test(text))
  );
}

/** After an explicit correction pivot, only the suffix states the student's current claim. */
function activeClaimSuffix(text) {
  const match = text.match(CORRECTION_PIVOT);
  if (match) return text.slice(match.index + match[0].length).trim();
  return text;
}

function usesCurrentClaim(text) {
  if (hasResolvedCorrection(text)) {
    return matchesAny(USES_CURRENT_PATTERNS, activeClaimSuffix(text));
  }
  return matchesAny(USES_CURRENT_PATTERNS, text);
}

/** Equal-current and less-current claims in one unrevised answer (e.g. "same but less after the load"). */
export function contradictoryEqualAndLessCurrent(text) {
  if (hasResolvedCorrection(text)) return false;
  const normalized = normalizeStudentText(text);
  const equalCue =
    matchesAny(SAME_PATH_PATTERNS, normalized) ||
    /\b(?:the\s+)?current\s+is\s+(?:the\s+)?same\b/i.test(normalized) ||
    /\b(?:same|equal)\s+(?:current|amps?|amperage|reading)\b/i.test(normalized);
  const lessCue =
    matchesAny(USES_CURRENT_PATTERNS, normalized) ||
    /\b(?:less|lower|weaker|smaller|decreased?)\s+(?:current|amps?|amperage|reading)\b/i.test(
      normalized,
    ) ||
    /\b(?:current|amps?|amperage)\s+is\s+(?:less|lower|weaker)\b/i.test(normalized) ||
    /\b(?:less|lower|weaker)\s+after\s+(?:the\s+)?(?:load|resistor|bulb|component)\b/i.test(
      normalized,
    );
  return equalCue && lessCue;
}

export function classifyLocally(stage, answer) {
  const text = normalizeStudentText(answer);
  if (!text || stage === "explore") return "unclear";

  if (stage === "open") {
    if (openStageContradictoryCurrentReadings(text)) return "unclear";
    const recognizesNoCurrent = matchesAny(NO_CURRENT_PATTERNS, text);
    const explainsOpenPath = matchesAny(OPEN_PATH_PATTERNS, text);
    return recognizesNoCurrent && explainsOpenPath ? "open-no-current" : "unclear";
  }

  if (contradictoryEqualAndLessCurrent(text)) return "unclear";

  const usesCurrent = usesCurrentClaim(text);
  const nearBattery = matchesAny(NEAR_BATTERY_PATTERNS, text);
  const samePath =
    matchesAny(SAME_PATH_PATTERNS, text) ||
    (stage === "predict" && predictSamePathFromSeriesContext(text));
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