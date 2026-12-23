import {
  allowedClassifications,
  classifyLocally,
  contradictoryEqualAndLessCurrent,
} from "../grading.mjs";
import { buildCompareStagePresentation, buildLocalPresentation } from "./local-diagnose-feedback.mjs";
import { calculateCurrent } from "../public/diagram.js";
import { HttpError } from "./http.mjs";
import { fireworksProcessingAllowed } from "./privacy-features.mjs";

const REQUEST_TIMEOUT_MS = 12_000;
const CONTEXT_STAGES = new Set(["predict", "transfer", "open", "explore"]);
const DISPLAY_LIMITS = { title: 70, detail: 150, reply: 420 };
const PRESENTATION_FOCUS = new Set(["a", "b", "first", "second", "switch"]);
const SCENE_VALUES = {
  voltage: new Set([3, 6, 9, 12]),
  first: new Set([5, 10, 15, 20, 30]),
  second: new Set([10, 20, 30, 40, 45, 60]),
  probeB: new Set(["before", "after", "side"]),
};
const CURRENT_READOUT = /\b\d+(?:\.\d+)?\s*(?:m?amps?|m?a|amperes?)\b/i;

function validateCircuit(value) {
  if (value === undefined) return undefined;
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, "circuit must be an object with valid scene values.");
  }
  const { voltage, first, second, probeB } = value;
  if (
    !SCENE_VALUES.voltage.has(voltage) ||
    !Number.isInteger(first) || first < 1 || first > 100 ||
    !Number.isInteger(second) || second < 1 || second > 100 ||
    (probeB !== undefined && !SCENE_VALUES.probeB.has(probeB))
  ) {
    throw new HttpError(400, "circuit must include allowed voltage, resistor, and probe values.");
  }
  return { voltage, first, second, probeB: probeB ?? "side" };
}

export function cleanDisplayText(value, limit) {
  if (typeof value !== "string" || CURRENT_READOUT.test(value)) return undefined;
  const cleaned = value
    .replace(/<[^>]*>/g, " ")
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const truncated = Array.from(cleaned).slice(0, limit).join("").trim();
  return truncated || undefined;
}

function cleanScene(value, stage) {
  if (stage !== "explore" || !value || typeof value !== "object" || Array.isArray(value)) {
    return undefined;
  }
  const scene = {};
  for (const key of Object.keys(SCENE_VALUES)) {
    if (SCENE_VALUES[key].has(value[key])) scene[key] = value[key];
  }
  return Object.keys(scene).length ? scene : undefined;
}

function cleanPresentation(value, stage) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const presentation = {};
  for (const [key, limit] of Object.entries(DISPLAY_LIMITS)) {
    const cleaned = cleanDisplayText(value[key], limit);
    if (cleaned) presentation[key] = cleaned;
  }
  if (PRESENTATION_FOCUS.has(value.focus)) presentation.focus = value.focus;
  const scene = cleanScene(value.scene, stage);
  if (scene) presentation.scene = scene;
  return Object.keys(presentation).length ? presentation : undefined;
}

function parseModelResponse(content, stage) {
  if (typeof content !== "string" || content.length > 8_000) return null;
  try {
    const parsed = JSON.parse(content);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const classification = stage === "explore"
      ? "unclear"
      : allowedClassifications(stage).includes(parsed.classification)
        ? parsed.classification
        : null;
    if (!classification) return null;
    return {
      classification,
      presentation: cleanPresentation(parsed.presentation, stage),
    };
  } catch {
  }
  return null;
}

export async function fireworksChat(messages, apiKey, maxTokens = 420) {
  const response = await fetch("https://api.fireworks.ai/inference/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    body: JSON.stringify({
      model: "accounts/fireworks/models/deepseek-v4p1-flash-1017",
      messages,
      response_format: { type: "json_object" },
      reasoning_effort: "none",
      temperature: 0,
      max_tokens: maxTokens,
      stream: false,
    }),
  });

  if (!response.ok) return null;
  let payload;
  try {
    payload = await response.json();
  } catch {
    return null;
  }
  return payload?.choices?.[0]?.message?.content ?? null;
}

async function classifyWithDeepSeek(stage, answer, circuit, apiKey) {
  const categories = allowedClassifications(stage).join(", ");
  const messages = [
    {
      role: "system",
      content: [
        "Classify a student's short answer about current in a series circuit.",
        "Return one JSON object with classification and, only when useful, an optional presentation object.",
        "Presentation may contain only title (70 chars), detail (150 chars), reply (420 chars), focus (a|b|first|second|switch), and scene (voltage|first|second|probeB).",
        "Allowed scene values: voltage 3, 6, 9, 12; first resistor 5, 10, 15, 20, 30; second resistor 10, 20, 30, 40, 45, 60; probeB before, after, side.",
        `The classification must be one of: ${categories}.`,
        "Circuit science: in one closed series path current is equal at every point; adding resistance changes current throughout the loop; a resistor does not consume current; an open or broken circuit has no current.",
        "Use uses-current only when the student says a resistor or component consumes current or current is lower after it.",
        "Use near-battery only when the student says current is greater near/before the battery or before a component.",
        "For stage transfer, use same-path only when the student says current is equal at both points and gives a single-path/no-branch reason, or clearly says current cannot split. 'Same at both' alone and 'one path' alone are unclear.",
        "For stage predict, same-path means the student clearly predicts equal current at the compared points.",
        "For stage open, use open-no-current only when the student says there is no current and explains that the path/circuit/switch is open, broken, or incomplete. 'No current' alone is unclear.",
        "For stage explore, this is a non-graded comparison turn: classification must be unclear. Give a short explanation or one clarifying question. You may suggest a valid scene change, but never claim it has been applied; the app decides whether to apply it.",
        "Do not put numerical current or meter readouts in title, detail, or reply. The circuit renderer computes readouts.",
        "Use the supplied circuit state as ground truth. Incoming resistor values may be any positive integer from 1 to 100 ohms; an omitted probeB means side. If no circuit state is supplied, ask a clarifying question instead of inventing one.",
        "Examples: 'A, because the resistor uses up some current.' => uses-current; 'A because it is closer to the battery.' => near-battery; 'Same at both. It is one path.' at transfer => same-path; 'Same at both.' alone at transfer => unclear; 'Neither point has current because the open switch breaks the path.' at open => open-no-current.",
        'Example JSON: {"classification":"uses-current","presentation":{"title":"Let us test that idea","detail":"A resistor changes current through the whole loop, not only one side.","reply":"What do you predict at both points?","focus":"second"}}',
        'Explore example JSON: {"classification":"unclear","presentation":{"title":"Compare both sides","reply":"Move point B after the second resistor to compare the readings.","focus":"b","scene":{"voltage":9,"first":30,"second":30,"probeB":"after"}}}',
        "Use unclear when evidence is missing, ambiguous, conflicting, or outside the stage's concept.",
        "For direct questions, use unclear and answer the question plainly in reply. Define terms first. Do not respond with another question.",
        "Classify the student's final stated idea. Do not include extra keys in either object.",
      ].join(" "),
    },
    {
      role: "user",
      content: JSON.stringify({ stage, answer, ...(circuit ? { circuit } : {}) }),
    },
  ];
  return parseModelResponse(await fireworksChat(messages, apiKey), stage);
}

/**
 * @param {object} body
 * @param {NodeJS.ProcessEnv} [env]
 */
export async function buildDiagnosePayload(body, env = process.env) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Request body must be a JSON object.");
  }

  const { answer, useAi, stage } = body;
  if (typeof answer !== "string" || answer.length > 500) {
    throw new HttpError(400, "answer must be a string of at most 500 characters.");
  }
  if (typeof useAi !== "boolean") {
    throw new HttpError(400, "useAi must be a boolean.");
  }
  if (typeof stage !== "string" || !CONTEXT_STAGES.has(stage)) {
    throw new HttpError(400, "stage must be predict, transfer, open, or explore.");
  }
  const circuit = validateCircuit(body.circuit);

  let unclearAttempt = 1;
  if (body.unclearAttempt !== undefined) {
    if (
      !Number.isInteger(body.unclearAttempt) ||
      body.unclearAttempt < 1 ||
      body.unclearAttempt > 10
    ) {
      throw new HttpError(400, "unclearAttempt must be an integer from 1 to 10 when provided.");
    }
    unclearAttempt = body.unclearAttempt;
  }

  const localClassification = classifyLocally(stage, answer);
  if (stage === "explore") {
    const circuitForCalc = { voltage: circuit.voltage, first: circuit.first, second: circuit.second, mode: "series" };
    const readoutAmps = calculateCurrent(circuitForCalc).toFixed(2);
    const presentation = buildCompareStagePresentation(answer, readoutAmps);
    return { classification: localClassification, source: "local", presentation };
  }
  const blockFireworksOverride =
    stage === "predict" &&
    localClassification === "unclear" &&
    contradictoryEqualAndLessCurrent(answer);

  if (useAi && fireworksProcessingAllowed(env) && !blockFireworksOverride) {
    try {
      const result = await classifyWithDeepSeek(
        stage,
        answer,
        circuit,
        env.FIREWORKS_API_KEY,
      );
      if (result) {
        const payload = { classification: result.classification, source: "deepseek" };
        if (result.presentation) payload.presentation = result.presentation;
        return payload;
      }
    } catch {
    }
  }

  const presentation = buildLocalPresentation(stage, answer, localClassification, unclearAttempt);
  const payload = { classification: localClassification, source: "local" };
  if (presentation) payload.presentation = presentation;
  return payload;
}