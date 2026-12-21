import { mouthTimeline } from "./hosted-voice.js";

const PHRASE_PAUSE_MS = 850;
const RESTART_DELAY_MS = 250;
const ECHO_GUARD_MS = 1_600;

const FILLER_WORDS = new Set(["ah", "er", "erm", "hmm", "hm", "uh", "um"]);
const INTERRUPT_WORDS = new Set([
  "actually",
  "enough",
  "no",
  "pause",
  "stop",
  "wait",
]);

function wordsIn(text) {
  return String(text ?? "")
    .toLocaleLowerCase()
    .match(/[\p{L}\p{N}]+/gu) ?? [];
}

function joinSpeech(left, right) {
  const a = String(left ?? "").trim();
  const b = String(right ?? "").trim();
  if (!a) return b;
  if (!b) return a;
  return `${a} ${b}`;
}

function isMeaningfulSpeech(text) {
  return wordsIn(text).some(
    (word) => !FILLER_WORDS.has(word) && (word.length >= 3 || INTERRUPT_WORDS.has(word)),
  );
}

/**
 * Browser-only voice input/output for the tutor prototype.
 *
 * `supported` describes speech recognition support. `speechSupported` describes
 * speech synthesis support. Recognition is started only after `start()` is called,
 * which should be done in response to a user gesture.
 */
export function createVoice({
  isBrowserRecognitionAllowed = () => false,
  onPartial = () => {},
  onAnswer = () => {},
  onState = () => {},
  onError = () => {},
  onInterrupt = () => {},
  onMouth = () => {},
} = {}) {
  const host = typeof window === "undefined" ? globalThis : window;
  const Recognition = host.SpeechRecognition || host.webkitSpeechRecognition;
  const synthesis = host.speechSynthesis;
  const Utterance = host.SpeechSynthesisUtterance || globalThis.SpeechSynthesisUtterance;
  const nativeRecognition = typeof Recognition === "function";
  function recognitionEnabled() {
    return nativeRecognition && isBrowserRecognitionAllowed();
  }
  const speechSupported = Boolean(synthesis && typeof Utterance === "function");

  let wantsListening = false;
  let currentRecognition = null;
  let recognitionGeneration = 0;
  let restartTimer = null;
  let phraseTimer = null;
  let finalResultCount = 0;
  let pendingFinal = "";
  let interim = "";
  let lastPartial = "";
  let state = "off";

  let speechGeneration = 0;
  let currentUtterance = null;
  let mouthTimer = null;
  let tutorSpeechText = "";
  let tutorIsSpeaking = false;
  let interruptSentForSpeech = false;
  let recentTutorSpeech = [];

  function setState(nextState) {
    if (state === nextState) return;
    state = nextState;
    try {
      onState(nextState);
    } catch (error) {
      reportError(error);
    }
  }

  function setPartial(value) {
    const next = String(value ?? "").trim();
    if (next === lastPartial) return;
    lastPartial = next;
    try {
      onPartial(next);
    } catch (error) {
      reportError(error);
    }
  }

  function clearPhraseTimer() {
    if (phraseTimer !== null) {
      clearTimeout(phraseTimer);
      phraseTimer = null;
    }
  }

  function flushPhrase() {
    clearPhraseTimer();
    const answer = pendingFinal.trim();
    pendingFinal = "";
    interim = "";
    setPartial("");
    if (answer) {
      try {
        onAnswer(answer);
      } catch (error) {
        reportError(error);
      }
    }
  }

  function discardPhrase() {
    clearPhraseTimer();
    pendingFinal = "";
    interim = "";
    setPartial("");
  }

  function schedulePhraseFlush() {
    clearPhraseTimer();
    phraseTimer = setTimeout(flushPhrase, PHRASE_PAUSE_MS);
  }

  function reportError(error) {
    try {
      onError(error instanceof Error ? error : new Error(String(error)));
    } catch {
      // A UI callback should not break microphone cleanup or recognition restarts.
    }
  }

  function setMouth(pose) {
    try {
      onMouth(pose);
    } catch (error) {
      reportError(error);
    }
  }

  function clearMouthTimer() {
    if (mouthTimer !== null) {
      clearTimeout(mouthTimer);
      mouthTimer = null;
    }
  }

  function estimateWordDuration(word, rate = 1) {
    const pace = Number.isFinite(rate) && rate > 0 ? rate : 1;
    return Math.max(150, Math.min(760, (100 + String(word).length * 44) / pace));
  }

  function estimateSpeechDuration(text, rate = 1) {
    const clean = String(text ?? "");
    const words = [...clean.matchAll(/[\p{L}\p{N}]+/gu)].map((match) => match[0]);
    const punctuation = clean.match(/[,.?!:;]/g) ?? [];
    const pauses = punctuation.reduce((total, mark) => total + (/[?!\.]/.test(mark) ? 220 : 135), 0);
    return Math.max(240, words.reduce((total, word) => total + estimateWordDuration(word, rate), 0) + pauses);
  }

  function wordAtCharacter(text, characterIndex) {
    const words = [...String(text ?? "").matchAll(/[\p{L}\p{N}]+/gu)];
    if (!words.length) return "";
    const target = Math.max(0, Number(characterIndex) || 0);
    return words.find((match) => target <= match.index + match[0].length)?.[0]
      ?? words.at(-1)[0];
  }

  function animateMouth(text, duration, token) {
    clearMouthTimer();
    const timeline = mouthTimeline(text, duration);
    const startedAt = Date.now();
    let index = 0;

    function update() {
      mouthTimer = null;
      if (speechGeneration !== token || !tutorIsSpeaking) return;
      const elapsed = Date.now() - startedAt;
      while (index < timeline.length && timeline[index].end <= elapsed) index += 1;
      setMouth(timeline[index]?.shape ?? "closed");
      if (index < timeline.length) {
        mouthTimer = setTimeout(update, Math.max(25, timeline[index].end - elapsed));
      } else {
        mouthTimer = setTimeout(() => {
          mouthTimer = null;
          if (speechGeneration === token && tutorIsSpeaking) setMouth("closed");
        }, 180);
      }
    }

    update();
  }

  function rememberTutorSpeech(text) {
    const clean = String(text ?? "").trim();
    if (!clean) return;
    const now = Date.now();
    recentTutorSpeech = recentTutorSpeech.filter((entry) => entry.expiresAt > now);
    recentTutorSpeech.push({ text: clean, expiresAt: now + ECHO_GUARD_MS });
    if (recentTutorSpeech.length > 4) recentTutorSpeech.shift();
  }

  function stripTutorEcho(text) {
    const original = String(text ?? "").trim();
    let heard = wordsIn(original);
    if (!heard.length) return "";

    const now = Date.now();
    recentTutorSpeech = recentTutorSpeech.filter((entry) => entry.expiresAt > now);
    const expectedTexts = [
      ...(tutorIsSpeaking && tutorSpeechText ? [tutorSpeechText] : []),
      ...recentTutorSpeech.map((entry) => entry.text),
    ];

    for (const expectedText of expectedTexts) {
      const spoken = wordsIn(expectedText);
      if (!spoken.length) continue;
      const spokenSet = new Set(spoken);

      if (heard.length === 1 && spokenSet.has(heard[0])) {
        return INTERRUPT_WORDS.has(heard[0]) ? heard.join(" ") : "";
      }

      const shared = heard.filter((word) => spokenSet.has(word));
      const overlap = shared.length / heard.length;
      if (overlap >= 0.6) {
        const unmatched = heard.filter((word) => !spokenSet.has(word));
        // Keep a real interruption appended to an otherwise echoed transcript.
        return unmatched.join(" ");
      }

      // A phrase may contain a clear tutor echo followed by the student's own words.
      let bestStart = -1;
      let bestLength = 0;
      for (let heardStart = 0; heardStart < heard.length; heardStart += 1) {
        for (let spokenStart = 0; spokenStart < spoken.length; spokenStart += 1) {
          let length = 0;
          while (
            heardStart + length < heard.length &&
            spokenStart + length < spoken.length &&
            heard[heardStart + length] === spoken[spokenStart + length]
          ) {
            length += 1;
          }
          if (length > bestLength) {
            bestStart = heardStart;
            bestLength = length;
          }
        }
      }
      if (bestLength >= 2) {
        heard = heard.filter((_, index) => index < bestStart || index >= bestStart + bestLength);
        if (!heard.length) return "";
        return heard.join(" ");
      }
    }

    return heard.length === wordsIn(original).length ? original : heard.join(" ");
  }

  function cancelSpeech() {
    speechGeneration += 1;
    clearMouthTimer();
    setMouth("rest");
    if (tutorIsSpeaking) rememberTutorSpeech(tutorSpeechText);
    tutorIsSpeaking = false;
    tutorSpeechText = "";
    currentUtterance = null;
    if (speechSupported) {
      try {
        synthesis.cancel();
      } catch (error) {
        reportError(error);
      }
    }
  }

  function maybeInterrupt(text) {
    if (!tutorIsSpeaking || interruptSentForSpeech || !isMeaningfulSpeech(text)) return;

    interruptSentForSpeech = true;
    cancelSpeech();
    try {
      onInterrupt(String(text).trim());
    } catch (error) {
      reportError(error);
    }
  }

  function recognitionIsCurrent(recognition, generation) {
    return currentRecognition === recognition && recognitionGeneration === generation;
  }

  function handleRecognitionResult(recognition, generation, event) {
    if (!recognitionIsCurrent(recognition, generation)) return;

    const results = event.results;
    if (!results) return;
    if (results.length < finalResultCount) finalResultCount = 0;

    const newFinals = [];
    let nextInterim = "";
    let index = finalResultCount;

    while (index < results.length) {
      const result = results[index];
      const transcript = stripTutorEcho(result?.[0]?.transcript ?? "");
      if (result?.isFinal) {
        if (transcript) newFinals.push(transcript);
        finalResultCount = index + 1;
        index += 1;
      } else {
        if (transcript) nextInterim = joinSpeech(nextInterim, transcript);
        break;
      }
    }

    if (newFinals.length) {
      pendingFinal = joinSpeech(pendingFinal, newFinals.join(" "));
    }

    interim = nextInterim;
    if (pendingFinal && interim) clearPhraseTimer();
    else if (pendingFinal && (newFinals.length || !interim)) schedulePhraseFlush();
    const caption = joinSpeech(pendingFinal, interim);
    setPartial(caption);
    maybeInterrupt(interim || newFinals.join(" "));
  }

  function stopRecognitionInstance(recognition) {
    if (!recognition) return;
    try {
      if (typeof recognition.abort === "function") recognition.abort();
      else recognition.stop();
    } catch {
      // The browser may already have ended the recognition session.
    }
  }

  function launchRecognition() {
    if (!wantsListening || !recognitionEnabled() || currentRecognition) return;

    let recognition;
    try {
      recognition = new Recognition();
    } catch (error) {
      wantsListening = false;
      setState("off");
      reportError(error);
      return;
    }

    const generation = ++recognitionGeneration;
    currentRecognition = recognition;
    finalResultCount = 0;
    interim = "";
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      if (recognitionIsCurrent(recognition, generation)) setState("listening");
    };
    recognition.onresult = (event) => handleRecognitionResult(recognition, generation, event);
    recognition.onerror = (event) => {
      if (!recognitionIsCurrent(recognition, generation)) return;
      const code = event?.error ?? "unknown";
      if (code === "aborted" || code === "no-speech") return;

      const error = new Error(code === "network"
        ? "Browser voice service is unavailable. Type your answer or try the mic again."
        : `Speech recognition error: ${code}`);
      error.code = code;
      reportError(error);

      if (["network", "not-allowed", "service-not-allowed", "audio-capture"].includes(code)) {
        wantsListening = false;
        currentRecognition = null;
        recognitionGeneration += 1;
        stopRecognitionInstance(recognition);
        setPartial("");
        setState("off");
      }
    };
    recognition.onend = () => {
      if (!recognitionIsCurrent(recognition, generation)) return;
      currentRecognition = null;
      if (!wantsListening) {
        setState("off");
        return;
      }
      if (restartTimer !== null) clearTimeout(restartTimer);
      restartTimer = setTimeout(() => {
        restartTimer = null;
        launchRecognition();
      }, RESTART_DELAY_MS);
    };

    try {
      recognition.start();
    } catch (error) {
      currentRecognition = null;
      recognitionGeneration += 1;
      const code = error?.name ?? "start-failed";
      if (code === "InvalidStateError") {
        restartTimer = setTimeout(() => {
          restartTimer = null;
          launchRecognition();
        }, RESTART_DELAY_MS);
        return;
      }
      wantsListening = false;
      setState("off");
      reportError(error);
    }
  }

  function start() {
    if (!recognitionEnabled()) {
      wantsListening = false;
      setState("off");
      reportError(new Error(nativeRecognition
        ? "Voice typing is turned off on this site. Please type your answer in the text box."
        : "Speech recognition is unavailable in this browser. Use the text input instead."));
      return false;
    }

    wantsListening = true;
    if (restartTimer !== null) {
      clearTimeout(restartTimer);
      restartTimer = null;
    }
    launchRecognition();
    return true;
  }

  function stop() {
    wantsListening = false;
    if (restartTimer !== null) {
      clearTimeout(restartTimer);
      restartTimer = null;
    }

    const recognition = currentRecognition;
    currentRecognition = null;
    recognitionGeneration += 1;
    stopRecognitionInstance(recognition);
    setState("off");
    discardPhrase();
  }

  function stopForPageHide() {
    stop();
    cancelSpeech();
  }

  function speak(text, onDone = () => {}) {
    cancelSpeech();
    if (!speechSupported) {
      reportError(new Error("Speech synthesis is unavailable in this browser. Show the tutor text instead."));
      try {
        onDone();
      } catch (error) {
        reportError(error);
      }
      return false;
    }

    const token = ++speechGeneration;
    const spokenText = String(text ?? "");
    const utterance = new Utterance(spokenText);
    currentUtterance = utterance;
    tutorSpeechText = spokenText;
    tutorIsSpeaking = true;
    interruptSentForSpeech = false;

    utterance.lang = "en-US";
    const localEnglishVoices = (synthesis.getVoices?.() ?? [])
      .filter((voice) => voice.localService && /^en(?:-|$)/i.test(voice.lang ?? ""));
    localEnglishVoices.sort((left, right) => {
      const score = (voice) => (/^en-US$/i.test(voice.lang) ? 2 : 0) + (voice.default ? 1 : 0);
      return score(right) - score(left);
    });
    if (localEnglishVoices[0]) utterance.voice = localEnglishVoices[0];

    utterance.onstart = () => {
      if (speechGeneration !== token || currentUtterance !== utterance) return;
      animateMouth(spokenText, estimateSpeechDuration(spokenText, utterance.rate), token);
    };
    utterance.onboundary = (event) => {
      if (speechGeneration !== token || currentUtterance !== utterance) return;
      if (event?.name && event.name !== "word") return;
      const word = wordAtCharacter(spokenText, event?.charIndex);
      if (word) animateMouth(word, estimateWordDuration(word, utterance.rate), token);
    };
    utterance.onend = () => {
      if (speechGeneration !== token || currentUtterance !== utterance) return;
      rememberTutorSpeech(tutorSpeechText);
      currentUtterance = null;
      tutorIsSpeaking = false;
      tutorSpeechText = "";
      clearMouthTimer();
      setMouth("rest");
      try {
        onDone();
      } catch (error) {
        reportError(error);
      }
    };
    utterance.onerror = (event) => {
      if (speechGeneration !== token || currentUtterance !== utterance) return;
      rememberTutorSpeech(tutorSpeechText);
      currentUtterance = null;
      tutorIsSpeaking = false;
      tutorSpeechText = "";
      clearMouthTimer();
      setMouth("rest");
      if (event?.error !== "canceled" && event?.error !== "interrupted") {
        const error = new Error(`Speech synthesis error: ${event?.error ?? "unknown"}`);
        error.code = event?.error ?? "unknown";
        reportError(error);
      }
      try {
        onDone();
      } catch (error) {
        reportError(error);
      }
    };

    try {
      synthesis.speak(utterance);
      return true;
    } catch (error) {
      rememberTutorSpeech(tutorSpeechText);
      currentUtterance = null;
      tutorIsSpeaking = false;
      tutorSpeechText = "";
      clearMouthTimer();
      setMouth("rest");
      reportError(error);
      try {
        onDone();
      } catch (callbackError) {
        reportError(callbackError);
      }
      return false;
    }
  }

  host.addEventListener?.("pagehide", stopForPageHide, { once: true });

  return {
    get supported() {
      return recognitionEnabled();
    },
    speechSupported,
    start,
    stop,
    speak,
    cancelSpeech,
  };
}
