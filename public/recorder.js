// Local speech detection keeps room silence off the network. Send a complete
// mono WAV per utterance, including a short lead-in for initial consonants.
function wav(frames, rate) {
  const samples = frames.length * frames[0].length;
  const data = new DataView(new ArrayBuffer(44 + samples * 2));
  function tag(offset, text) {
    [...text].forEach((c, i) => data.setUint8(offset + i, c.charCodeAt(0)));
  }
  tag(0, 'RIFF');
  data.setUint32(4, 36 + samples * 2, true);
  tag(8, 'WAVEfmt ');
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true);
  data.setUint16(22, 1, true);
  data.setUint32(24, rate, true);
  data.setUint32(28, rate * 2, true);
  data.setUint16(32, 2, true);
  data.setUint16(34, 16, true);
  tag(36, 'data');
  data.setUint32(40, samples * 2, true);
  let index = 44;
  for (const frame of frames) {
    for (const sample of frame) {
      data.setInt16(index, Math.round(Math.max(-1, Math.min(1, sample)) * 32767), true);
      index += 2;
    }
  }
  return data.buffer;
}

export function createRecorder({onLevel, onState, onAnswer, onError}) {
  let context, stream, node, request;
  let frames = [], voiced = 0, quiet = 0, noise = .002;
  let listening = false;
  function reset() {
    frames = [];
    voiced = quiet = 0;
  }
  function pause() {
    listening = false;
    request?.abort();
    request = null;
    reset();
    if (stream) stream.getAudioTracks()[0].enabled = false;
    onState('off');
  }
  function close() {
    pause();
    node?.disconnect();
    stream?.getTracks().forEach(track => track.stop());
    context?.close().catch(() => {});
    context = stream = node = null;
  }
  function listen() {
    if (!stream || listening || request) return;
    const track = stream.getAudioTracks()[0];
    if (track.readyState === 'ended') return;
    track.enabled = listening = true;
    context.resume().catch(() => onError('Could not resume the microphone.'));
    onState('listening');
  }
  async function submit() {
    // Keep 160 ms of trailing silence while dropping most of the pause used
    // to decide the speaker has finished.
    const body = wav(frames.slice(0, frames.length - Math.max(0, quiet - 8)), context.sampleRate);
    pause();
    const controller = new AbortController();
    request = controller;
    onState('transcribing');
    try {
      const res = await fetch('/api/transcribe', {
        method:'POST', headers:{'Content-Type':'audio/wav'}, body, signal:controller.signal,
      });
      const result = await res.json();
      if (request !== controller) return;
      if (!res.ok) throw new Error(result.error || 'Could not transcribe your answer.');
      request = null;
      onState('off');
      if (result.text?.trim()) onAnswer(result.text.trim());
      else listen();
    } catch (error) {
      if (request !== controller) return;
      request = null;
      onError(error.message);
      listen();
    }
  }
  function read({data}) {
    if (!listening) return;
    const rms = Math.sqrt(data.reduce((sum, v) => sum + v * v, 0) / data.length);
    onLevel(Math.min(1, rms * 12), stream.getAudioTracks()[0].label);
    frames.push(data);
    const loud = rms > Math.max(.007, noise * 3);
    if (loud) {
      voiced++;
      quiet = 0;
      if (voiced === 4) onState('recording');
    } else {
      quiet++;
      if (voiced < 4) noise += .04 * (rms - noise);
    }
    if (voiced < 4) {
      if (quiet > 5) voiced = 0;
      if (frames.length > 16) frames.shift();
    } else if (quiet >= 36 || frames.length >= Math.min(1250, 960000 / data.length)) {
      void submit();
    }
  }
  async function open() {
    close();
    const engine = new AudioContext({sampleRate:16000});
    context = engine;
    try {
      const ready = engine.resume();
      const input = await navigator.mediaDevices.getUserMedia({
        audio:{echoCancellation:true, noiseSuppression:true, autoGainControl:true},
      });
      if (engine !== context) {
        input.getTracks().forEach(track => track.stop());
        return;
      }
      stream = input;
      const track = stream.getAudioTracks()[0];
      track.enabled = false;
      track.onended = () => {
        if (stream !== input) return;
        close();
        onError('Microphone disconnected. Restart the lesson to reconnect.');
      };
      await Promise.all([ready, engine.audioWorklet.addModule('/mic-frames.js')]);
      if (engine !== context) return;
      node = new AudioWorkletNode(engine, 'mic-frames', {numberOfOutputs:0});
      node.port.onmessage = read;
      engine.createMediaStreamSource(input).connect(node);
    } catch (error) {
      if (context === engine) close();
      throw error;
    }
  }
  return {open, listen, pause, close};
}
