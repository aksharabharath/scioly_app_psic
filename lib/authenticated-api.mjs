import { buildDiagnosePayload } from "./diagnose.mjs";
import { coachPracticeFromBody } from "./coach-handlers.mjs";
import { speakWithDeepgram } from "./speech-handlers.mjs";
import { HttpError, readJson, sendError, sendJson, setCommonHeaders } from "./http.mjs";
import { getAppRuntime, isAllowedLocalOriginForAccount, slowDown } from "./app-runtime.mjs";
import { transcribe } from "../transcribe.mjs";
import { feedbackReportPublicConfig } from "./feedback-report-config.mjs";
import {
  browserSpeechRecognitionAllowed,
  deepgramProcessingAllowed,
  fireworksProcessingAllowed,
  HOSTED_VOICE_UNAVAILABLE,
} from "./privacy-features.mjs";

export async function requireAuthUser(req, res, runtime) {
  if (!runtime.accountsEnabled || !runtime.accounts) {
    req.resume?.();
    sendError(res, 503, "Account storage is not configured on this host.");
    return null;
  }
  const userId = await runtime.accounts.signedInUserId(req);
  if (!userId) {
    req.resume?.();
    sendError(res, 401, "Sign in to use Circuit Lab.");
    return null;
  }
  return userId;
}

export async function handleApiConfig(req, res) {
  const runtime = await getAppRuntime();
  if (!runtime.origin.isAllowedHost(req)) {
    req.resume?.();
    return sendError(res, 403, "Unrecognized app address.");
  }
  const userId = await requireAuthUser(req, res, runtime);
  if (!userId) return;
  sendJson(res, 200, {
    aiAvailable: fireworksProcessingAllowed(runtime.env),
    transcriptionAvailable: deepgramProcessingAllowed(runtime.env),
    ttsAvailable: deepgramProcessingAllowed(runtime.env),
    browserSpeechRecognitionAvailable: browserSpeechRecognitionAllowed(runtime.env),
    ...feedbackReportPublicConfig(runtime.env),
  });
}

export async function handleApiDiagnose(req, res) {
  const runtime = await getAppRuntime();
  if (!runtime.origin.isAllowedHost(req)) {
    req.resume?.();
    return sendError(res, 403, "Unrecognized app address.");
  }
  if (!isAllowedLocalOriginForAccount(req, runtime)) {
    req.resume?.();
    return sendError(res, 403, "Tutor requests must come from this demo.");
  }
  const userId = await requireAuthUser(req, res, runtime);
  if (!userId) return;
  if (!runtime.policy.allowProvider(userId)) return slowDown(req, res);
  try {
    const body = await readJson(req);
    const payload = await buildDiagnosePayload(body, runtime.env);
    sendJson(res, 200, payload);
  } catch (error) {
    if (error instanceof HttpError) sendError(res, error.status, error.message);
    else sendError(res, 500, "Unable to classify this answer.");
  }
}

export async function handleApiCoach(req, res) {
  const runtime = await getAppRuntime();
  if (!runtime.origin.isAllowedHost(req)) {
    req.resume?.();
    return sendError(res, 403, "Unrecognized app address.");
  }
  if (!isAllowedLocalOriginForAccount(req, runtime)) {
    req.resume?.();
    return sendError(res, 403, "Tutor requests must come from this demo.");
  }
  const userId = await requireAuthUser(req, res, runtime);
  if (!userId) return;
  if (!runtime.policy.allowProvider(userId)) return slowDown(req, res);
  try {
    await coachPracticeFromBody(await readJson(req), res, runtime.env);
  } catch (error) {
    if (error instanceof HttpError) sendError(res, error.status, error.message);
    else sendError(res, 500, "Unable to complete this coaching request.");
  }
}

export async function handleApiSpeech(req, res) {
  const runtime = await getAppRuntime();
  if (!runtime.origin.isAllowedHost(req)) {
    req.resume?.();
    return sendError(res, 403, "Unrecognized app address.");
  }
  if (!isAllowedLocalOriginForAccount(req, runtime)) {
    req.resume?.();
    return sendError(res, 403, "Speech requests must come from this demo.");
  }
  const userId = await requireAuthUser(req, res, runtime);
  if (!userId) return;
  if (!runtime.policy.allowProvider(userId)) return slowDown(req, res);
  if (!deepgramProcessingAllowed(runtime.env)) {
    req.resume?.();
    return sendError(res, 503, HOSTED_VOICE_UNAVAILABLE);
  }
  try {
    await speakWithDeepgram(req, res, runtime.env);
  } catch (error) {
    if (error instanceof HttpError) sendError(res, error.status, error.message);
    else sendError(res, 502, "Pip’s voice could not be generated.");
  }
}

export async function handleApiTranscribe(req, res) {
  const runtime = await getAppRuntime();
  if (!runtime.origin.isAllowedHost(req)) {
    req.resume?.();
    return sendError(res, 403, "Unrecognized app address.");
  }
  if (req.method !== "POST") {
    setCommonHeaders(res);
    res.writeHead(405, { Allow: "POST" });
    res.end();
    return;
  }
  if (!isAllowedLocalOriginForAccount(req, runtime)) {
    return sendError(res, 403, "Transcription requests must come from this demo.");
  }
  const userId = await requireAuthUser(req, res, runtime);
  if (!userId) return;
  if (!runtime.policy.allowProvider(userId)) return slowDown(req, res);
  if (!deepgramProcessingAllowed(runtime.env)) {
    req.resume?.();
    return sendError(res, 503, HOSTED_VOICE_UNAVAILABLE);
  }
  setCommonHeaders(res);
  try {
    await transcribe(req, res, runtime.env.DEEPGRAM_API_KEY, runtime.env);
  } catch {
    if (!res.headersSent) sendError(res, 502, "Deepgram could not transcribe that recording.");
    else res.destroy();
  }
}