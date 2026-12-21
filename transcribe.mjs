import { deepgramProcessingAllowed, HOSTED_VOICE_UNAVAILABLE } from "./lib/privacy-features.mjs";

const MAX_AUDIO_BYTES = 2 * 1024 * 1024;
const AUDIO_FORMATS = new Map([
  ['audio/webm', 'webm'],
  ['audio/ogg', 'ogg'],
  ['audio/mp4', 'mp4'],
  ['audio/mpeg', 'mp3'],
  ['audio/wav', 'wav'],
]);

function reply(response, status, data) {
  response.writeHead(status, {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store'});
  response.end(JSON.stringify(data));
}

export async function transcribe(request, response, apiKey, env = process.env) {
  if (!deepgramProcessingAllowed(env)) {
    request.resume?.();
    reply(response, 503, { error: HOSTED_VOICE_UNAVAILABLE });
    return;
  }
  if (!apiKey) {
    reply(response, 503, { error: HOSTED_VOICE_UNAVAILABLE });
    return;
  }
  const contentType = request.headers['content-type']?.split(';')[0].trim().toLowerCase();
  const extension = AUDIO_FORMATS.get(contentType);
  const declaredLength = Number(request.headers['content-length']);
  if (!extension || declaredLength > MAX_AUDIO_BYTES) {
    request.resume();
    reply(response, extension ? 413 : 415, {error:'Use a supported recording under 2 MB.'});
    return;
  }
  const pieces = [];
  let length = 0;
  for await (const piece of request) {
    length += piece.length;
    if (length > MAX_AUDIO_BYTES) {
      // Stop reading oversized uploads while allowing the error response to flush.
      response.setHeader('Connection', 'close');
      reply(response, 413, {error:'Recording exceeds 2 MB.'});
      return;
    }
    pieces.push(piece);
  }
  if (!length) {
    reply(response, 400, {error:'The recording is empty.'});
    return;
  }

  const cancelled = new AbortController();
  const cancel = () => cancelled.abort();
  response.once('close', cancel);
  try {
    const upstream = await fetch('https://api.deepgram.com/v1/listen?model=nova-3&language=en-US&smart_format=true', {
      method:'POST',
      headers:{Authorization:`Token ${apiKey}`, "Content-Type":contentType},
      body:Buffer.concat(pieces),
      signal:AbortSignal.any([cancelled.signal, AbortSignal.timeout(15_000)]),
    });
    if (!upstream.ok) throw new Error('Transcription failed');
    const text = (await upstream.json()).results?.channels?.[0]?.alternatives?.[0]?.transcript;
    if (typeof text !== 'string') throw new Error('Transcription response missing text');
    reply(response, 200, {text:text.trim().slice(0, 500)});
  } catch {
    if (!cancelled.signal.aborted) reply(response, 502, {error:'Deepgram could not transcribe that recording. Try again or type your answer.'});
  } finally {
    response.off('close', cancel);
  }
}
