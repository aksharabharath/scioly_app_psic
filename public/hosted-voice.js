const AudioEngine = globalThis.AudioContext || globalThis.webkitAudioContext;
const FRAME = globalThis.requestAnimationFrame?.bind(globalThis) || ((callback) => setTimeout(callback, 16));
const CANCEL_FRAME = globalThis.cancelAnimationFrame?.bind(globalThis) || clearTimeout;

export function speechChunks(text, max = 185) {
  const clean = String(text ?? "").replace(/Ω/g, " ohms ").replace(/÷/g, " divided by ")
    .replace(/\s+/g, " ").trim();
  const chunks = [];
  let remaining = clean;
  while (remaining.length > max) {
    const window = remaining.slice(0, max + 1);
    const sentence = Math.max(window.lastIndexOf(". "), window.lastIndexOf("? "), window.lastIndexOf("! ")) + 1;
    const split = sentence >= max / 2 ? sentence : window.lastIndexOf(" ");
    const end = split > 0 ? split : max;
    chunks.push(remaining.slice(0, end).trim());
    remaining = remaining.slice(end).trimStart();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

function phonemeShape(cluster) {
  const sound = cluster.toLowerCase();
  if (/^(b|p|m)$/.test(sound)) return "closed";
  if (/^(oo|ou|ow|oa|o|u|w|wh|q|qu)$/.test(sound)) return "round";
  if (/^(ee|ea|ie|ai|ay|ei|e|i|y|f|v|s|z|sh|ch)$/.test(sound)) return "wide";
  return "open";
}

function wordMouthShapes(word) {
  const clusters = word.toLowerCase().match(/(?:tch|sch|sh|ch|th|ph|wh|qu|ng|ck|oo|ee|ea|ai|ay|oa|ow|ou|oi|oy|ie|ei|[a-z])/g) || [];
  const shapes = [];
  for (const cluster of clusters) {
    const shape = phonemeShape(cluster);
    const vowel = /[aeiouy]/.test(cluster);
    const weight = vowel ? 1.55 : /^(b|p|m)$/.test(cluster) ? 0.72 : 0.9;
    const previous = shapes.at(-1);
    if (previous?.shape === shape) previous.weight += weight * 0.72;
    else shapes.push({ shape, weight });
  }
  return shapes;
}

/** Approximate mouth poses spaced over a clip or utterance duration. */
export function mouthTimeline(text, duration) {
  const parts = [];
  const tokens = String(text ?? "").toLowerCase().match(/[a-z]+|[^a-z]+/g) || [];
  for (const token of tokens) {
    if (/^[a-z]+$/.test(token)) {
      parts.push(...wordMouthShapes(token));
    } else if (/[.,?!:;]/.test(token)) {
      const mark = token.match(/[.,?!:;]/g) || [];
      const weight = mark.reduce((sum, value) => sum + (/[?!]/.test(value) ? 1.3 : /[:;]/.test(value) ? 1.05 : 0.75), 0);
      parts.push({ shape: "closed", weight });
    }
  }

  if (!parts.length) return duration > 0 ? [{ start: 0, end: duration, shape: "closed" }] : [];
  const totalWeight = parts.reduce((sum, part) => sum + part.weight, 0);
  let cursor = 0;
  return parts.map((part, index) => {
    const start = cursor;
    cursor = index === parts.length - 1 ? duration : cursor + duration * part.weight / totalWeight;
    return { start, end: cursor, shape: part.shape };
  });
}

const RATE = 24000;
const BATCH = 2048; // bytes, about 43 ms of mono 16-bit PCM

// Network reads can split a 16-bit sample. Only hand off whole samples.
async function receiveSpeech(text, signal, enqueue) {
  const response = await fetch('/api/speech', {
    method:'POST', signal,
    headers:{'Content-Type':'application/json', Accept:'audio/pcm'},
    body:JSON.stringify({text}),
  });
  if (!response.ok || !response.headers.get('content-type')?.startsWith('audio/pcm')) {
    throw new Error('Speech stream unavailable.');
  }
  const reader = response.body.getReader();
  const pieces = [];
  let size = 0;
  let pending = new Uint8Array(0);
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      pieces.push(value);
      size += value.length;
      const joined = new Uint8Array(pending.length + value.length);
      joined.set(pending);
      joined.set(value, pending.length);
      pending = joined;
      if (pending.length < BATCH) continue;
      const end = pending.length - pending.length % 2;
      enqueue(pending.subarray(0, end));
      pending = pending.slice(end);
    }
  } finally {
    reader.releaseLock();
  }
  if (!size || size % 2) throw new Error('Incomplete speech stream.');
  if (pending.length) enqueue(pending);
  const audio = new Uint8Array(size);
  let offset = 0;
  for (const piece of pieces) {
    audio.set(piece, offset);
    offset += piece.length;
  }
  return audio;
}

// Schedule every block on the same audio clock. Only one analyser drives
// the mouth, including across sentence boundaries and network stalls.
function playback(context, signal, mouth) {
  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  analyser.connect(context.destination);
  const samples = new Float32Array(analyser.fftSize);
  const sources = new Set();
  const queue = [];
  let cursor = 0, frame, lastChange = 0, pose, level = 0;
  let drained;
  function paint() {
    const now = context.currentTime;
    while (queue.length && queue[0].end <= now) queue.shift();
    const block = queue[0];
    analyser.getFloatTimeDomainData(samples);
    const rms = Math.sqrt(samples.reduce((sum, v) => sum + v * v, 0) / samples.length);
    level += (rms - level) * .38;
    let next = 'closed';
    if (block && now >= block.start && level > .009) {
      const elapsed = block.offset + now - block.start;
      next = block.line.timeline.find(part => part.end > elapsed)?.shape || 'open';
    }
    if (next !== pose && (next === 'closed' || now - lastChange > .05)) {
      mouth(next);
      pose = next;
      lastChange = now;
    }
    frame = FRAME(paint);
  }
  function enqueue(bytes, line) {
    if (signal.aborted) return;
    const buffer = context.createBuffer(1, bytes.length / 2, RATE);
    const channel = buffer.getChannelData(0);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let i = 0; i < channel.length; i++) channel[i] = view.getInt16(i * 2, true) / 32768;
    const clip = context.createBufferSource();
    clip.buffer = buffer;
    clip.connect(analyser);
    const start = Math.max(context.currentTime + .012, cursor);
    cursor = start + buffer.duration;
    queue.push({start, end:cursor, offset:line.duration, line});
    line.duration += buffer.duration;
    sources.add(clip);
    clip.onended = () => {
      clip.disconnect();
      sources.delete(clip);
      if (!sources.size) drained?.();
    };
    clip.start(start);
    if (frame === undefined) paint();
  }
  function stop() {
    signal.removeEventListener('abort', stop);
    for (const clip of sources) {
      clip.stop();
      clip.disconnect();
    }
    sources.clear();
    analyser.disconnect();
    CANCEL_FRAME(frame);
    drained?.();
  }
  signal.addEventListener('abort', stop, {once:true});
  return {enqueue, stop, drain:() => new Promise(resolve => {
    drained = resolve;
    if (!sources.size) resolve();
  })};
}

export function createHostedVoice({onMouth = () => {}, onUnavailable = () => {}} = {}) {
  let context, controller;
  const recent = new Map();
  async function wake() {
    if (!AudioEngine) return false;
    try {
      context ??= new AudioEngine();
      if (context.state !== 'running') await context.resume();
      return context.state === 'running';
    } catch { return false; }
  }
  function cancel() {
    controller?.abort();
    controller = undefined;
    onMouth('rest');
  }
  async function speak(text, onDone = () => {}, onFallback) {
    cancel();
    const request = new AbortController();
    controller = request;
    const {signal} = request;
    let player, delegated = false, started = false;
    try {
      if (context?.state !== 'running' && !await wake()) throw new Error('Audio paused.');
      if (signal.aborted) return;
      player = playback(context, signal, onMouth);
      for (const chunk of speechChunks(text)) {
        if (signal.aborted) return;
        const line = {duration:0, timeline:mouthTimeline(chunk, chunk.length / 16)};
        const enqueue = bytes => {
          player.enqueue(bytes, line);
          started = true;
        };
        if (recent.has(chunk)) enqueue(recent.get(chunk));
        else {
          const audio = await receiveSpeech(chunk, signal, enqueue);
          if (signal.aborted) return;
          if (recent.size >= 12) recent.delete(recent.keys().next().value);
          recent.set(chunk, audio);
        }
        // Refine the duration estimate when the last sample arrives. Start
        // fetching the next sentence immediately while this one still plays.
        line.timeline = mouthTimeline(chunk, line.duration);
      }
      await player.drain();
    } catch (error) {
      if (signal.aborted) return;
      if (!started && onFallback) {
        delegated = true;
        onFallback(error);
      } else {
        onUnavailable('Speech interrupted. Tap Replay to hear the full response.');
      }
    } finally {
      if (controller === request) {
        player?.stop();
        controller = undefined;
        onMouth('rest');
        if (!delegated) onDone();
      }
    }
  }
  return {supported:Boolean(AudioEngine), wake, speak, cancel, clearCache:() => recent.clear()};
}
