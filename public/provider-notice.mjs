/** Student-facing footer copy from /api/config flags (no provider names when features are off). */

export function signedInProviderNotice(config = {}) {
  const aiAvailable = Boolean(config.aiAvailable);
  const hostedVoice = Boolean(config.transcriptionAvailable || config.ttsAvailable);
  const browserSpeech = Boolean(config.browserSpeechRecognitionAvailable);
  const parts = [];
  if (aiAvailable) {
    parts.push('External AI may process typed answers when you use tutoring features.');
  } else {
    parts.push('External AI is off; Pip uses built-in rules for explanations.');
  }
  if (hostedVoice) {
    parts.push('Hosted voice uses Deepgram when you use the microphone or Pip’s voice.');
  } else if (browserSpeech) {
    parts.push('Hosted voice is off; browser voice typing may be available, or type your answers.');
  } else {
    parts.push('Voice features are off on this site; type your answers in the box below.');
  }
  return parts.join(' ');
}