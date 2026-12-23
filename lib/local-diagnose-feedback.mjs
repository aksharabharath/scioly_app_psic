/**
 * Deterministic coaching copy for local rule-based diagnosis (no LLM).
 * Used when classifyLocally returns unclear or when the guest path has no cloud AI.
 */

import { classifyLocally, contradictoryEqualAndLessCurrent } from "../grading.mjs";

const ANALOGY_HINT =
  /\b(?:hose|garden\s+hose|pipe|water\s+analogy|plumbing|faucet|leak)\b/i;
const ENERGY_ONLY =
  /\b(?:burns?\s+energy|energy\s+(?:drops?|decreases?)|load\s+burns?)\b/i;
const VAGUE_SAMENESS =
  /^(?:same|equal|the\s+same|they(?:'re| are)\s+the\s+same)[.!?\s]*$/i;
const LETTER_ONLY = /^(?:a|b)[.!?\s]*$/i;
const CIRCUIT_TOPIC =
  /\b(?:current|amp|meter|ammeter|battery|resistor|series|path|loop|charge|wire|circuit|probe|ohm|voltage|\ba\b|\bb\b)/i;
const TOO_SHORT = (text) => text.replace(/\s+/g, " ").trim().length < 12;

function normalize(answer) {
  return answer
    .trim()
    .toLowerCase()
    .replace(/['‘]/g, "'")
    .replace(/\bequel\b/g, "equal")
    .replace(/\bcurent\b/g, "current");
}

/** Lightweight cue flags for feedback (not used for final classification). */
function cueFlags(text) {
  const usesCurrent =
    /\b(?:soaks?\s+up|uses?\s+up|consumes?|drains?|less\s+after|second\s+meter\s+has\s+to\s+show\s+less)\b/i.test(
      text,
    ) && /\b(?:current|amperage|amps?)\b/i.test(text);
  const samePath = /\b(?:same|equal)\b/i.test(text) && /\b(?:current|amps?|amperage|both|meters?)\b/i.test(text);
  const nearBattery =
    /\b(?:closer|near|before|ahead\s+of)\b/i.test(text) &&
    /\b(?:battery|resistor)\b/i.test(text) &&
    /\b(?:more|higher|greater|stronger|hotter)\b/i.test(text);
  const onePath = /\b(?:one\s+path|single\s+loop|no\s+branch)/i.test(text);
  const noCurrent = /\bno\s+current\b/i.test(text);
  const openPath = /\b(?:open|broken|incomplete)\s+(?:path|circuit|switch|loop)\b/i.test(text);
  const definiteLabels = [usesCurrent, nearBattery, samePath && onePath, noCurrent && openPath].filter(
    Boolean,
  ).length;
  const conflicting =
    (usesCurrent && samePath) ||
    (usesCurrent && nearBattery) ||
    (nearBattery && samePath) ||
    (noCurrent && !openPath && /\b(?:still\s+)?\d/.test(text));
  return { usesCurrent, samePath, nearBattery, onePath, noCurrent, openPath, conflicting, definiteLabels };
}

function stageScaffold(stage, attempt) {
  if (attempt < 2) return undefined;
  if (stage === "predict") {
    return "Name both points A and B, say whether you predict the same current or a higher reading at one point, and give one reason tied to the single closed loop (for example, whether charge can split off).";
  }
  if (stage === "transfer") {
    return "Say whether A and B match, and why charge cannot leave the one-loop path to create a split.";
  }
  if (stage === "open") {
    return "Describe the switch or gap and why charge cannot keep circulating when the loop is broken.";
  }
  return "Add one reason tied to the circuit path or the meters, not just a single word.";
}

const PREDICT_UNCLEAR_CLARIFY_TITLE = "Clarify your prediction";

/**
 * @returns {{ category: string, title: string, reply: string, detail?: string } | null}
 */
export function predictUnclearFeedback(text, attempt) {
  const scaffold = stageScaffold("predict", attempt);
  const cues = cueFlags(text);

  if (contradictoryEqualAndLessCurrent(text)) {
    return {
      category: "contradictory-equal-and-less",
      title: "Conflicting ideas",
      detail: "You suggested the current is the same and also less somewhere along the loop.",
      reply:
        attempt >= 2
          ? scaffold
          : "You said the current is the same and also less after the load. In one series loop, those cannot both be true—pick one claim about A versus B and explain why along the single path.",
    };
  }

  if (cues.conflicting) {
    return {
      category: "conflicting-ideas",
      title: "Conflicting ideas",
      detail: "Your explanation mixes different stories about the current.",
      reply:
        attempt >= 2
          ? scaffold
          : "You suggested more than one idea about the current (for example, the same everywhere and also less after the load). Pick one claim and explain why, using this single closed loop.",
    };
  }

  if (LETTER_ONLY.test(text.trim())) {
    const point = /^b/i.test(text.trim()) ? "B" : "A";
    return {
      category: "letter-only",
      title: PREDICT_UNCLEAR_CLARIFY_TITLE,
      detail: "A letter alone does not explain your reasoning.",
      reply:
        attempt >= 2
          ? scaffold
          : `You picked point ${point}. Explain why you think the current would be higher there, lower after the load, or the same at both points—and tie it to the one path between them.`,
    };
  }

  if (VAGUE_SAMENESS.test(text.trim())) {
    return {
      category: "letter-only-sameness",
      title: PREDICT_UNCLEAR_CLARIFY_TITLE,
      reply:
        attempt >= 2
          ? scaffold
          : "You said the current would be the same or equal. What is one reason based on this single series path—not just the word same?",
    };
  }

  if (ANALOGY_HINT.test(text)) {
    return {
      category: "analogy",
      title: PREDICT_UNCLEAR_CLARIFY_TITLE,
      reply:
        attempt >= 2
          ? scaffold
          : "Your analogy can help—now state clearly: do you predict the same amperage at A and B, or higher at one point, and why along this closed loop?",
    };
  }

  if (ENERGY_ONLY.test(text) && !cues.usesCurrent) {
    return {
      category: "energy-vs-current",
      title: PREDICT_UNCLEAR_CLARIFY_TITLE,
      reply:
        attempt >= 2
          ? scaffold
          : "Energy is transferred to the load, but current is not used up—the same charge flows through the whole loop. Do you predict the same current at A and B, or higher at one point? Give one reason tied to this single path.",
    };
  }

  if (cues.usesCurrent) {
    return {
      category: "near-miss-consumption",
      title: PREDICT_UNCLEAR_CLARIFY_TITLE,
      reply:
        attempt >= 2
          ? scaffold
          : "You linked the resistor to less current downstream. Charge is not used up in the loop—still state what you predict at A versus B and what about this single path supports that.",
    };
  }

  if (cues.noCurrent || /\b(?:switch\s+open|broken\s+path|open\s+circuit)\b/i.test(text)) {
    return {
      category: "open-circuit-wrong-stage",
      title: PREDICT_UNCLEAR_CLARIFY_TITLE,
      detail: "This question is about a closed series circuit at A and B.",
      reply:
        attempt >= 2
          ? scaffold
          : "This circuit is closed for now. For points A and B, do you predict the same current or a higher reading at one point—and why along the one path?",
    };
  }

  const appearanceOnly =
    /\b(?:red|black|blue|green|color|colour)\b/i.test(text) &&
    !/\b(?:current|amp|meter|same|equal|higher|lower|path|loop|charge|resistor|battery)\b/i.test(text);

  if (
    (cues.samePath || /\b(?:readings?|meters?)\b/i.test(text)) &&
    /\b(?:\ba\b|\bb\b|both)\b/i.test(text) &&
    !cues.onePath &&
    !cues.usesCurrent &&
    !cues.nearBattery
  ) {
    return {
      category: "conclusion-without-path-reason",
      title: PREDICT_UNCLEAR_CLARIFY_TITLE,
      reply:
        attempt >= 2
          ? scaffold
          : "You suggested the current matches at both points. What is one reason based on this being one closed loop with nowhere for charge to split off?",
    };
  }

  if (appearanceOnly || !CIRCUIT_TOPIC.test(text)) {
    return {
      category: "off-topic",
      title: PREDICT_UNCLEAR_CLARIFY_TITLE,
      reply:
        attempt >= 2
          ? scaffold
          : "Focus on this series circuit: before you compare readings, predict whether current is higher at A, at B, or the same at both—and give a reason along the loop.",
    };
  }

  if (
    /\b(?:not\s+sure|unsure|maybe|perhaps|i\s+think|i\s+guess|probably|idk|don't\s+know)\b/i.test(text)
  ) {
    return {
      category: "uncertain-guess",
      title: PREDICT_UNCLEAR_CLARIFY_TITLE,
      reply:
        attempt >= 2
          ? scaffold
          : "It is fine to be unsure—still make a testable prediction: same current at A and B, or higher at one point? Then add one reason using the single path through both resistors.",
    };
  }

  if (
    /\b(?:uses?\s+up|used\s+up|consumes?|eats?|chews?|leftovers?|spent|soaks?|nibbles?|grabs?)\b/i.test(text) &&
    !cues.usesCurrent
  ) {
    return {
      category: "near-miss-consumption",
      title: PREDICT_UNCLEAR_CLARIFY_TITLE,
      reply:
        attempt >= 2
          ? scaffold
          : "You linked the resistor to a change in flow. State clearly what you predict at A versus B, and explain your reasoning along the single loop (I am not scoring whether charge disappears).",
    };
  }

  if (
    /\b(?:closer|near|before|after|upstream|downstream|first|leaves?\s+the\s+battery)\b/i.test(text) &&
    !cues.nearBattery
  ) {
    return {
      category: "near-miss-position",
      title: PREDICT_UNCLEAR_CLARIFY_TITLE,
      reply:
        attempt >= 2
          ? scaffold
          : "You used position on the loop. Do you predict higher current at A, at B, or the same at both—and what about the single path supports that?",
    };
  }

  if (cues.samePath && !cues.onePath && !TOO_SHORT(text)) {
    return {
      category: "conclusion-without-path-reason",
      title: PREDICT_UNCLEAR_CLARIFY_TITLE,
      reply:
        attempt >= 2
          ? scaffold
          : "You suggested the current matches at both points. What is one reason based on this being one closed loop with nowhere for charge to split off?",
    };
  }

  if (TOO_SHORT(text) && !cues.definiteLabels) {
    return {
      category: "too-short",
      title: PREDICT_UNCLEAR_CLARIFY_TITLE,
      reply:
        attempt >= 2
          ? scaffold
          : "Add a bit more: compare A and B, say same or different current, and mention what happens along the path between them.",
    };
  }

  if (attempt >= 2 && scaffold) {
    return {
      category: "scaffold-attempt-2",
      title: "Let's narrow it down",
      reply: scaffold,
    };
  }

  return {
    category: "incomplete-reasoning",
    title: PREDICT_UNCLEAR_CLARIFY_TITLE,
    reply:
      "I need your prediction about A and B (same current or higher at one point) plus one reason tied to this single series path—not a repeat of the opening question.",
  };
}

/**
 * Local coaching when guest compare stage has no AI and student sends free text.
 */
export function buildCompareStagePresentation(answer, readoutAmps) {
  const text = normalize(answer);
  const reading = String(readoutAmps);

  const compareMisconception = classifyLocally("predict", answer);
  if (compareMisconception === "uses-current") {
    return {
      category: "compare-uses-current",
      title: "Check both meters",
      reply: `Both meters read ${reading} A at A and B. Current is not used up in a series loop—charge keeps circulating, so both points show the same amperage. How does that compare with your idea that B would read lower?`,
      focus: "second",
    };
  }
  if (compareMisconception === "near-battery") {
    return {
      category: "compare-near-battery",
      title: "Check both meters",
      reply: `Both meters read ${reading} A here—the same at A and B. Position on the loop does not create a higher current at one probe in a single closed path. What do those matching readings tell you?`,
      focus: "second",
    };
  }

  if (
    /\b(?:was wrong|reconsider|change my (?:mind|answer|prediction)|now i (?:think|believe)|i meant)\b/i.test(text)
  ) {
    return {
      category: "compare-reconsider",
      title: "Revising your prediction",
      reply: `You are rethinking your prediction. The meters still read ${reading} A at A and B in this closed loop. Say clearly what you now predict and why—or change resistors to test the one-path idea.`,
      focus: "second",
    };
  }

  const meterFocus =
    /\b(?:meters?|readings?|ammeters?|both|gauge)\b/i.test(text) &&
    /\b(?:same|equal|match|agree|read|show|0\.\d|\d+\s*(?:a|amps?))/i.test(text);

  if (meterFocus) {
    return {
      category: "compare-meter-reading",
      title: "What the meters show",
      reply: `Both meters read ${reading} A here. Does that match what you predicted about the series path? If not, use the resistor buttons to test another value, or say what you would change in your explanation.`,
      focus: "second",
    };
  }

  if (
    /\b(?:both|same|equal|match)\b/i.test(text) &&
    /\b(?:current|amp|reading|loop|path)\b/i.test(text)
  ) {
    return {
      category: "compare-equal-observation",
      title: "Compare the readings",
      reply: `The meters both show ${reading} A in this closed loop. How does that fit with your prediction? Try a different resistor value if you want to see whether they still match.`,
      focus: "second",
    };
  }

  return {
    category: "compare-refocus",
    title: "Use the meters",
    reply: `Look at the live readings (${reading} A at A and B). Do they agree or disagree with what you predicted? Change resistor 2, swap resistors, or say what you notice about those two values.`,
    focus: "second",
  };
}

export function buildLocalPresentation(stage, answer, classification, unclearAttempt = 1) {
  const attempt = Math.min(Math.max(Number(unclearAttempt) || 1, 1), 5);
  const text = normalize(answer);
  if (!text) {
    return {
      title: "Add your reasoning",
      reply: "Type a short explanation in your own words before pressing Send.",
    };
  }

  if (classification !== "unclear") {
    return undefined;
  }

  if (stage === "predict") {
    const fb = predictUnclearFeedback(text, attempt);
    return { title: fb.title, detail: fb.detail, reply: fb.reply, category: fb.category };
  }

  const cues = cueFlags(text);
  const scaffold = stageScaffold(stage, attempt);

  if (stage === "transfer" && cues.samePath && !cues.onePath) {
    return {
      title: "Same reading—why?",
      reply:
        attempt >= 2
          ? scaffold
          : "You said the readings match. In this new circuit, explain why the current cannot split off anywhere along the loop.",
    };
  }

  if (stage === "open" && cues.noCurrent && !cues.openPath) {
    return {
      title: "Connect to the open path",
      reply:
        attempt >= 2
          ? scaffold
          : "You said there is no current—good start. Also explain what happens to the path when the switch opens or the loop breaks.",
    };
  }

  if (attempt >= 2 && scaffold) {
    return { title: "Let's narrow it down", reply: scaffold };
  }

  if (stage === "open") {
    return {
      title: "Open-loop reasoning",
      reply: "When the switch opens, does charge keep circulating? Explain what happens to the complete path.",
    };
  }
  return {
    title: "Keep explaining",
    reply: "Trace the loop from the battery through both resistors. Where could current split, and what do both meters show?",
  };
}

/** Test helper: prediction-stage classification + unclear coaching category. */
export function diagnosePredictFeedback(answer, unclearAttempt = 1) {
  const classification = classifyLocally("predict", answer);
  const presentation = buildLocalPresentation("predict", answer, classification, unclearAttempt);
  return {
    classification,
    category: presentation?.category ?? null,
    reply: presentation?.reply ?? null,
  };
}