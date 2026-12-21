/**
 * Child-privacy feature gates. Fail closed unless an operator sets explicit env flags.
 *
 * PIP_EXTERNAL_AI=enabled   — allow Fireworks/DeepSeek processing (requires FIREWORKS_API_KEY).
 * PIP_HOSTED_VOICE=enabled  — allow Deepgram STT/TTS (requires DEEPGRAM_API_KEY).
 * PIP_BROWSER_SPEECH=enabled — allow browser SpeechRecognition in the client (vendor may process audio).
 */

const ENABLED = "enabled";
const DISABLED = "disabled";

function flagValue(raw) {
  return String(raw ?? "").trim().toLowerCase();
}

export function externalAiProcessingAllowed(env = process.env) {
  const flag = flagValue(env.PIP_EXTERNAL_AI);
  if (flag === ENABLED) return true;
  if (flag === DISABLED) return false;
  return false;
}

export function hostedVoiceProcessingAllowed(env = process.env) {
  const flag = flagValue(env.PIP_HOSTED_VOICE);
  if (flag === ENABLED) return true;
  if (flag === DISABLED) return false;
  return false;
}

export function fireworksProcessingAllowed(env = process.env) {
  return Boolean(env.FIREWORKS_API_KEY) && externalAiProcessingAllowed(env);
}

export function deepgramProcessingAllowed(env = process.env) {
  return Boolean(env.DEEPGRAM_API_KEY) && hostedVoiceProcessingAllowed(env);
}

export function browserSpeechRecognitionAllowed(env = process.env) {
  const flag = flagValue(env.PIP_BROWSER_SPEECH);
  if (flag === ENABLED) return true;
  if (flag === DISABLED) return false;
  return false;
}

export const EXTERNAL_AI_UNAVAILABLE =
  "External AI tutoring is turned off on this site right now. Pip will still use built-in rules where possible. You can keep practicing by typing your answer.";

export const HOSTED_VOICE_UNAVAILABLE =
  "Hosted voice (microphone transcription and Pip’s cloud voice) is turned off on this site. Please type your answer instead.";