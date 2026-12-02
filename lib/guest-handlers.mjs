import { accessPolicy } from "../access.mjs";
import { buildDiagnosePayload } from "./diagnose.mjs";
import { HttpError, readJson, sendError, sendJson } from "./http.mjs";
import { createOriginGuard } from "./origin.mjs";
import { feedbackReportPublicConfig } from "./feedback-report-config.mjs";
import { fireworksProcessingAllowed } from "./privacy-features.mjs";

export const GUEST_CIRCUIT_LESSON_ID = "series";

/**
 * @param {NodeJS.ProcessEnv} [env]
 */
export function createGuestRuntime(env = process.env) {
  const origin = createOriginGuard(env);
  const policy = accessPolicy(env.CIRCUIT_LAB_HTTPS_ORIGIN);
  return { origin, policy, env };
}

export function guestConfigPayload(env = process.env) {
  return {
    lessonId: GUEST_CIRCUIT_LESSON_ID,
    mode: "guest-circuit",
    aiAvailable: fireworksProcessingAllowed(env),
    transcriptionAvailable: false,
    ttsAvailable: false,
    browserSpeechRecognitionAvailable: false,
    ...feedbackReportPublicConfig(env),
  };
}

export function slowDown(req, res) {
  req.resume?.();
  res.setHeader("Retry-After", "60");
  sendError(res, 429, "Too many requests. Please wait a minute.");
}

/**
 * @param {import('node:http').IncomingMessage} req
 * @param {import('node:http').ServerResponse} res
 * @param {ReturnType<typeof createGuestRuntime>} runtime
 */
export async function handleGuestConfig(req, res, runtime) {
  if (!runtime.origin.isAllowedHost(req)) {
    req.resume?.();
    sendError(res, 403, "Unrecognized app address.");
    return;
  }
  sendJson(res, 200, guestConfigPayload(runtime.env));
}

/**
 * @param {import('node:http').IncomingMessage} req
 * @param {import('node:http').ServerResponse} res
 * @param {ReturnType<typeof createGuestRuntime>} runtime
 * @param {object} [parsedBody]
 */
export async function handleGuestDiagnose(req, res, runtime, parsedBody) {
  if (!runtime.origin.isAllowedHost(req)) {
    req.resume?.();
    sendError(res, 403, "Unrecognized app address.");
    return;
  }
  if (!runtime.origin.isAllowedLocalOrigin(req, runtime.policy)) {
    req.resume?.();
    sendError(res, 403, "Guest requests must come from this demo.");
    return;
  }
  if (!runtime.policy.allowGuestDiagnose(req)) {
    return slowDown(req, res);
  }
  try {
    const body = parsedBody ?? await readJson(req);
    const payload = await buildDiagnosePayload(body, runtime.env);
    sendJson(res, 200, payload);
  } catch (error) {
    if (error instanceof HttpError) {
      sendError(res, error.status, error.message);
      return;
    }
    sendError(res, 500, "Unable to check that explanation.");
  }
}