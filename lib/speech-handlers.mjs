import { pipeline } from "node:stream/promises";
import { HttpError, readJson, sendError, setCommonHeaders } from "./http.mjs";
import { deepgramProcessingAllowed, HOSTED_VOICE_UNAVAILABLE } from "./privacy-features.mjs";

const REQUEST_TIMEOUT_MS = 12_000;

export async function speakWithDeepgram(req, res, env = process.env) {
  const body = await readJson(req);
  const input = typeof body?.text === "string" ? body.text.trim() : "";
  if (!input || input.length > 200) throw new HttpError(400, "Speech text must contain 1 to 200 characters.");

  if (!deepgramProcessingAllowed(env)) {
    throw new HttpError(503, HOSTED_VOICE_UNAVAILABLE);
  }
  const apiKey = env.DEEPGRAM_API_KEY;
  if (!apiKey) throw new HttpError(503, HOSTED_VOICE_UNAVAILABLE);
  const signal = new AbortController();
  const stop = () => signal.abort();
  res.once("close", stop);
  try {
    const pcm = req.headers.accept === "audio/pcm";
    const container = pcm ? "none" : "wav";
    const generated = await fetch(`https://api.deepgram.com/v1/speak?model=aura-2-helena-en&encoding=linear16&container=${container}&sample_rate=24000`, {
      method: "POST",
      headers: { Authorization: `Token ${apiKey}`, "Content-Type": "application/json" },
      signal: AbortSignal.any([signal.signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
      body: JSON.stringify({ text: input }),
    });
    if (!generated.ok) throw new Error("Speech generation failed.");
    setCommonHeaders(res);
    res.writeHead(200, {
      "Content-Type": pcm ? "audio/pcm; rate=24000; channels=1" : "audio/wav",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders?.();
    await pipeline(generated.body, res, { signal: signal.signal });
  } catch {
    if (res.headersSent) res.destroy();
    else if (!signal.signal.aborted) sendError(res, 502, "Pip’s voice could not be generated.");
  } finally {
    res.off("close", stop);
  }
}