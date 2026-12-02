import {showExploration} from './explore.js';
import {lost, asking, anatomyId, gasExchange, basicSteps} from './teaching.js';
import {showSteps} from './tutorial.js';
import {createRecorder} from './recorder.js';
import { mountCharacter } from './character.js';
import { calculateCurrent, renderDiagram } from './diagram.js';
import { createVoice } from './voice.js';
import { setupAccount } from './account.js';
import { createHostedVoice } from './hosted-voice.js';
import {isExplanatoryRequest, pickAnswer, practiceLessons, resolveCoachChoice} from './olympiad.js';
import { drawDashboard, drawSignedOutHome } from './dashboard.js';
import { drawEvidence } from './lesson-evidence.js';
import {
  initPrivacy,
  showPrivacyDialog,
  requestPrivacyAcknowledgement,
  requestTestDriveAcknowledgement,
  resetPrivacyAcknowledgement,
  resetTestDriveAcknowledgement,
  syncPrivacyAckForAccount,
} from './privacy.js';
import {createSessionStartGate} from './session-start-gate.mjs';
import {
  GUEST_CIRCUIT_HASH,
  guestHashActive,
  setGuestHash,
  isGuestCircuitLesson,
  setGuestNoticeAckedInTab,
  isGuestNoticeAckedInTab,
} from './guest-demo.mjs';
import {
  guestBannerText,
  guestOpenCaption,
  guestReadyStatusLabel,
  guestInputPlaceholder,
  guestSendButtonLabel,
  guestAnswerHint,
} from './guest-copy.mjs';
import {signedInProviderNotice} from './provider-notice.mjs';
import {initFeedbackReportUi} from './feedback-report-ui.mjs';

let guestEntryInFlight = false;
let syncingGuestRoute = false;
let guestOnlyHost = false;

const sessionStartGate = createSessionStartGate();

const $ = id => document.getElementById(id);
const answer = $('answer');
const pip = mountCharacter($('character'));
const hostedVoice = createHostedVoice({
  onMouth: pip.setMouth,
  onUnavailable(message) { $('feedback').textContent = message; },
});
const predictions = {
  predict: 'In this circuit, where is the current higher: A, B, or the same at both? Tell me why.',
  transfer: 'Here is a fresh circuit. Compare the current at A and B, and tell me what makes you think so.',
  open: 'What happens to the current at A and B when the switch opens? Tell me why.',
};
const examples = {
  predict: 'Compare A before the 20 Ω resistor with B just after it.',
  transfer: 'A and B have moved. Predict what the meters would say.',
  open: 'Imagine opening the switch in this single-path circuit.',
};
const titles = {
  predict: 'Where is the current higher?',
  compare: 'Compare both sides',
  transfer: 'What do you predict here?',
  open: 'What if the switch opens?',
  switch: 'Open and close the loop',
  recap: 'Your Circuit Lab recap',
};
const seriesId = 'series';
const switchesId = 'switches';
let lessonId = seriesId;
let practicePhase = 'first';
let branchOpen = false;
let stage = 'predict';
/** Per-stage count of consecutive local "unclear" diagnoses (guest coaching loop). */
let unclearAttempts = { predict: 0, transfer: 0, open: 0, compare: 0 };
/** Guest predict stage: student sent unclear text; show clarification UI instead of the opening prompt. */
let predictionClarifying = false;
/** Compare stage: student is revising an earlier prediction; keep meters visible but coach as predict. */
let compareReconsidering = false;
let active = false;
let signedInUser = null;
let testDriveMode = false;
let accountGeneration = 0;
let requestingMic = false;

function lessonAccess() {
  return Boolean(signedInUser) || testDriveMode;
}

function coachApiPath() {
  return '/api/coach';
}

function diagnoseApiPath() {
  return testDriveMode ? '/api/guest/diagnose' : '/api/diagnose';
}

const GUEST_CIRCUIT_HINTS = {
  predictClarifying:
    'Still Step 1 — clarify your prediction: compare A and B, say whether current is the same or different, and add one reason along the loop. Pip’s note above responds to what you already typed.',
  predict: 'Step 1: Predict whether current is higher at A, at B, or the same at both — and say why. Type your answer below, then press Send.',
  compare: 'Step 2: Both meters show the calculated current (amperes). Change resistor 2 or swap resistors to test your idea. Meters update instantly from Pip’s code.',
  compareReconsider:
    'Still Step 2 — revise your prediction while using the live meters as reference. Say whether current is the same at A and B or higher at one point, with a reason along the loop.',
  transfer: 'New wire layout — predict again before you rely on memory.',
  open: 'What happens to current when the switch opens? Explain the broken path.',
  switch: 'Toggle the switch and watch both meters.',
  explore: 'Try resistor buttons or ask Pip to describe the diagram.',
};

function updateGuestCircuitHint() {
  const el = $('circuit-guest-hint');
  if (!el) return;
  if (!testDriveMode || practiceLessons.get(lessonId)) {
    el.hidden = true;
    return;
  }
  el.hidden = false;
  if (predictionClarifying && stage === 'predict') {
    el.textContent = GUEST_CIRCUIT_HINTS.predictClarifying;
    return;
  }
  if (compareReconsidering && stage === 'compare') {
    el.textContent = GUEST_CIRCUIT_HINTS.compareReconsider;
    return;
  }
  el.textContent = GUEST_CIRCUIT_HINTS[stage] || GUEST_CIRCUIT_HINTS.predict;
}

function updateCircuitReading(source) {
  const el = $('circuit-reading');
  if (!el || practiceLessons.get(lessonId)) {
    if (el) el.hidden = true;
    return;
  }
  const showMeters = stage === 'compare' || stage === 'switch';
  if (!showMeters) {
    el.hidden = true;
    return;
  }
  el.hidden = false;
  el.textContent = `Calculated loop current: ${readout()} A (both meters)`;
  if (source) el.dataset.source = source;
  else delete el.dataset.source;
}

function invalidateSessionStartup() {
  sessionStartGate.reset();
  requestingMic = false;
}

function sessionStartupStillValid(attemptId, epoch, generation) {
  return (
    sessionStartGate.isCurrent(attemptId, epoch) &&
    generation === accountGeneration &&
    Boolean(signedInUser)
  );
}
let aiAvailable = false;
let started = false;
let audio = true;
let mic = false;
let status = 'idle';
let turn;
let caption = '';
let animationTimer;
let first = 10;
let second = 20;
let voltage = 6;
let swapped = false;
let probeB;
let switchOpen = false;
let applied = false;
let switchApplied = false;
let transferAttempted = false;
let switchAttempted = false;
let seriesFollowup = false;
let showingDescription = false;
let savedProgress = null;
let cuePart;
let cueHideTimer;
let recorderState = 'off';
let recorderAvailable = false;
let hostedSpeechAvailable = false;
let browserSpeechRecognitionAllowed = false;
let muted = false;
let resumeTimer;
let configReady;
function pauseInput() {
  clearTimeout(resumeTimer);
  recorder.pause();
  if (mic) voice.stop();
}
function resumeInput() {
  if (testDriveMode) return;
  clearTimeout(resumeTimer);
  resumeTimer = setTimeout(() => {
    if (!active || muted || turn || document.hidden || status !== 'idle' || testDriveMode) return;
    if (recorderAvailable) recorder.listen();
    else if (voice.supported) voice.start();
  }, 220);
}
let presentation;
let feedbackReportRecipient = null;
let feedbackReportAppVersion = 'unavailable';
let feedbackReportSnapshot = null;
let pendingFeedbackReportMeta = null;
/** @type {ReturnType<typeof initFeedbackReportUi> | null} */
let feedbackReportUi = null;

const voice = createVoice({
  isBrowserRecognitionAllowed: () => browserSpeechRecognitionAllowed,
  onMouth: pip.setMouth,
  onPartial(text) {
    if (testDriveMode) return;
    if (active && text) setCaption(text, 'YOU · LIVE');
  },
  onAnswer(text) {
    if (testDriveMode || !active) return;
    $('last-heard').textContent = `You said: ${text}`;
    $('feedback').textContent = '';
    handleAnswer(text, true).finally(resumeInput);
  },
  onInterrupt() {
    if (active) interrupt();
  },
  onState(state) {
    mic = state === 'listening';
    paintVoice();
    if (active && status === 'idle') paintStatus('idle');
  },
  onError(message) {
    $('feedback').textContent = message?.message || String(message || 'Microphone unavailable. You can still type.');
  },
});

const recorderOptions = {
  onLevel(level, device) {
    $('level').value = level;
    if ($('device').textContent !== device) $('device').textContent = device;
  },
  onState(state) {
    recorderState = state;
    $('input-level').hidden = !['listening','recording'].includes(state);
    paintVoice();
    if (!active || testDriveMode) return;
    if (state === 'listening' || state === 'recording') paintStatus('listening');
    if (state === 'transcribing') paintStatus('thinking');
    if (state === 'off' && !turn && ['listening', 'thinking'].includes(status)) paintStatus('idle');
  },
  onAnswer(text) {
    if (testDriveMode || !active || !text) return;
    $('last-heard').textContent = `You said: ${text}`;
    $('feedback').textContent = '';
    handleAnswer(text, true).finally(resumeInput);
  },
  onError(message) {
    $('feedback').textContent = message?.message || String(message || 'Could not transcribe that recording.');
  },
};

const recorder = createRecorder(recorderOptions);

function paintVoice() {
  const micButton = $('mic');
  micButton.disabled = testDriveMode || !active || (!recorderAvailable && !voice.supported);
  micButton.setAttribute('aria-pressed', String(muted));
  $('mic-label').textContent = muted ? 'Unmute' : 'Mute';
  micButton.title = muted ? 'Unmute microphone' : 'Mute microphone';
  const speechSupported = (hostedSpeechAvailable && hostedVoice.supported) || voice.speechSupported;
  $('audio').disabled = !speechSupported;
  $('replay').textContent = started ? 'Replay' : 'Test speaker';
  $('replay').disabled = (started && !caption) || !audio || !speechSupported || Boolean(turn) || recorderState === 'transcribing';
  $('audio').title = audio ? 'Silence Pip' : 'Turn on Pip’s voice';
  $('audio').setAttribute('aria-label', $('audio').title);
  $('audio').setAttribute('aria-pressed', String(audio && speechSupported));
}

function paintStatus(state) {
  status = state;
  const animation = testDriveMode
    ? (state === 'thinking' ? 'thinking' : 'idle')
    : state === 'idle' && active && mic ? 'listening' : state;
  pip.setState(testDriveMode && state === 'idle' ? 'idle' : animation);
  const idleLabel = stage === 'recap'
    ? 'Complete'
    : testDriveMode && state === 'idle'
      ? guestReadyStatusLabel()
      : active && muted && !testDriveMode
        ? 'Mic muted'
        : 'Ready';
  $('status').textContent = {
    idle: idleLabel,
    listening: recorderState === 'recording' ? 'Hearing you' : 'Listening',
    thinking: recorderState === 'transcribing' ? 'Transcribing' : 'Thinking',
    speaking: 'Speaking',
    pointing: 'Speaking',
  }[animation];
}

function setCaption(text, label = 'TUTOR CAPTION') {
  $('caption-label').textContent = label;
  $('caption').textContent = text;
}

function clearGuestDialogue() {
  $('student-explanation-text').textContent = '';
  $('pip-feedback-text').textContent = '';
  $('student-explanation-block').hidden = true;
  $('pip-feedback-block').hidden = true;
  $('tutor-prompt-box').hidden = false;
  pendingFeedbackReportMeta = null;
  feedbackReportSnapshot = null;
  feedbackReportUi?.clearReportable();
}

function applyFeedbackReportConfig(config) {
  if (config?.appVersion) feedbackReportAppVersion = config.appVersion;
  feedbackReportRecipient = config?.feedbackReportRecipient ?? null;
}

function queueFeedbackReportMeta({classification, source, category}) {
  pendingFeedbackReportMeta = {classification, source, category};
}

function attachFeedbackReportFromPipText(text) {
  if (!testDriveMode || !pendingFeedbackReportMeta || !text?.trim()) return;
  if ($('pip-feedback-block').hidden) return;
  const meta = pendingFeedbackReportMeta;
  pendingFeedbackReportMeta = null;
  feedbackReportSnapshot = {
    snapshotId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    lessonId,
    stage,
    classification: meta.classification ?? 'unavailable',
    interpretationSource: meta.source ?? 'unavailable',
    presentationCategory: meta.category ?? null,
    pipFeedbackText: text.trim(),
    feedbackDisposition: 'shown',
    reportedAt: new Date().toISOString(),
  };
  feedbackReportUi?.setReportable(feedbackReportSnapshot);
}

function deliverGuestTutorText(text, {asPrompt = false} = {}) {
  if (asPrompt) {
    $('tutor-prompt-box').hidden = false;
    $('pip-feedback-block').hidden = true;
    setCaption(text, 'What to do');
    return;
  }
  $('tutor-prompt-box').hidden = true;
  $('pip-feedback-block').hidden = false;
  $('pip-feedback-text').textContent = text;
  attachFeedbackReportFromPipText(text);
}

function showGuestStudentExplanation(text) {
  $('student-explanation-text').textContent = text;
  $('student-explanation-block').hidden = false;
}

function interrupt() {
  if ($('feedback').textContent === 'Drawing…') $('feedback').textContent = '';
  turn?.abort();
  turn = undefined;
  clearTimeout(animationTimer);
  voice.cancelSpeech();
  hostedVoice.cancel();
  if (active) pauseInput();
  else recorder.close();
  clearTimeout(cueHideTimer);
  cueHideTimer = setTimeout(() => moveCue(), 180);
  paintStatus('idle');
}

function moveCue(part) {
  const cue = $('pip-cue');
  cuePart = part;
  const target = part && $('diagram').querySelector(`[data-part="${part}"]`);
  if (!target || $('diagram-frame').hidden) {
    cue.hidden = true;
    return;
  }
  const frame = $('diagram-frame').getBoundingClientRect();
  const marker = target.getBoundingClientRect();
  cue.hidden = false;
  const x = Math.max(2, Math.min(frame.width - cue.offsetWidth, marker.left + marker.width / 2 - frame.left - 16));
  const y = Math.max(0, marker.top - frame.top - cue.offsetHeight - 7);
  cue.style.transform = `translate(${x}px, ${y}px)`;
}

function say(text, gesture = false, part) {
  if (active) pauseInput();
  else recorder.close();
  caption = text;
  paintVoice();
  voice.cancelSpeech();
  hostedVoice.cancel();
  clearTimeout(animationTimer);
  clearTimeout(cueHideTimer);
  if (testDriveMode) {
    const asPrompt = $('student-explanation-block').hidden
      && $('pip-feedback-block').hidden
      && stage === 'predict'
      && !predictionClarifying;
    deliverGuestTutorText(text, {asPrompt});
    paintStatus(gesture ? 'pointing' : 'idle');
    moveCue(gesture ? part || ({compare:'second', open:'switch', switch:'switch'})[stage] || 'a' : undefined);
    return;
  }
  setCaption(text);
  paintStatus(gesture ? 'pointing' : 'speaking');
  moveCue(gesture ? part || ({compare:'second', open:'switch', switch:'switch'})[stage] || 'a' : undefined);
  const finish = () => { paintStatus('idle'); resumeInput(); };
  if (!audio) { finish(); return; }
  const browserSpeech = (error) => {
    if (error) $('feedback').textContent = 'Trying the browser voice…';
    if (!(audio && voice.speechSupported && voice.speak(text, finish))) {
      if (audio) $('feedback').textContent = 'Playback failed. Check site audio permissions and try Replay.';
      animationTimer = setTimeout(finish, 900);
    }
  };
  if (audio && hostedSpeechAvailable && hostedVoice.supported) {
    hostedVoice.speak(text, finish, browserSpeech);
    return;
  }
  browserSpeech();
}

function button(text, action, {pressed, primary} = {}) {
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = text;
  if (pressed !== undefined) {
    control.className = 'selected';
    control.setAttribute('aria-pressed', pressed);
  }
  if (primary) control.classList.add('primary');
  control.addEventListener('click', action);
  return control;
}

const explorations = [];
let lessonCaption = '';
function hideExploration() {
  explorations.length = 0;
  $('explore').replaceChildren();
  $('explore').hidden = true;
  $('lesson-view').hidden = false;
}
function resumeLesson() {
  interrupt();
  hideExploration();
  say(lessonCaption || currentChallenge()?.question || $('scene-detail').textContent);
}
function renderExploration() {
  const entry = explorations.at(-1);
  $('lesson-view').hidden = true;
  $('explore').hidden = false;
  showExploration($('explore'),entry,{
    ask:explore, resume:resumeLesson,
    back:explorations.length > 1 ? previousVisual : null,
    read:text => { interrupt(); say(text); },
  });
  say(entry.visual.answer);
}
function previousVisual() {
  interrupt();
  if (explorations.length < 2) return resumeLesson();
  explorations.pop();
  renderExploration();
}
async function explore(text) {
  if (!active || !lessonAccess() || testDriveMode) return;
  interrupt();
  if (!explorations.length) lessonCaption = caption;
  const controller = new AbortController();
  turn = controller;
  paintStatus('thinking');
  paintVoice();
  $('feedback').textContent = 'Drawing…';
  const current = explorations.at(-1);
  const selected = current?.visual.nodes[current.selected ?? 0]?.label;
  const view = [current?.visual.title, selected, caption, !current && steps?.[stepIndex]?.text,
    !practiceLessons.has(lessonId) ? describe(scene()) : ''].filter(Boolean).join(' · ');
  try {
    const response = await fetch('/api/coach',{
      method:'POST', headers:{'Content-Type':'application/json'}, signal:controller.signal,
      body:JSON.stringify({
        mode:'explore', lessonId, round:practicePhase === 'transfer' ? 'transfer' : 'first',
        view:view.slice(0,480), answer:text,
        history:explorations.slice(-4).map(({student,visual})=>({student:student.slice(0,260),pip:visual.answer.slice(0,380)})),
      }),
    });
    if (response.status === 401) return location.reload();
    const result = await response.json();
    if (controller.signal.aborted || !active) return;
    if (!response.ok || !result.visual) throw new Error('No visual');
    explorations.push({student:text,visual:result.visual});
    if (explorations.length > 8) explorations.shift();
    $('feedback').textContent = '';
    renderExploration();
  } catch {
    if (controller.signal.aborted) return;
    $('feedback').replaceChildren(button('Retry diagram',()=>explore(text)));
    say('I couldn’t load that diagram. You can try again or ask another question.');
  } finally {
    if (turn === controller) { turn = undefined; paintVoice(); }
  }
}

let offering = false;
let steps;
let stepIndex = 0;
let misses = 0;
let previousHelp = '';

function resetHelp() {
  hideExploration();
  offering = false;
  steps = null;
  misses = 0;
  previousHelp = '';
  $('tutorial').hidden = true;
}

function helpButtons() {
  const actions = $('help-actions');
  actions.hidden = !active || testDriveMode;
  actions.replaceChildren();
  if (!active || testDriveMode) return;
  if (offering) {
    actions.append(button('Yes, show me', beginTutorial, {primary:true}), button('Keep trying', returnToQuestion));
  } else if (steps) {
    actions.append(button('Close tutorial', returnToQuestion));
  } else {
    actions.append(button('I don’t know this at all', () => offerTutorial()));
  }
  if (aiAvailable && !offering && !testDriveMode) {
    actions.append(button('Draw this for me', () => explore('Draw a diagram explaining the current idea, focusing on the most recent explanation.')));
  }
}

function offerTutorial(intro = '') {
  interrupt();
  offering = true;
  steps = null;
  $('tutorial').hidden = true;
  helpButtons();
  say((intro ? intro + ' ' : '') + 'Want a quick tutorial?');
}

function currentChallenge() {
  const lesson = practiceLessons.get(lessonId);
  return practicePhase === 'transfer' ? lesson?.transfer : lesson;
}

function returnToQuestion() {
  interrupt();
  resetHelp();
  draw();
  say(currentChallenge()?.question || predictions[stage] || $('scene-detail').textContent);
}

function showStep(index, speech) {
  interrupt();
  stepIndex = index;
  offering = false;
  helpButtons();
  showSteps($('tutorial'), steps, index, lessonId === anatomyId && practicePhase !== 'transfer',
    i => showStep(i), returnToQuestion);
  previousHelp = speech || steps[index].text;
  say(previousHelp);
}

function beginTutorial() {
  const lesson = practiceLessons.get(lessonId);
  if (lessonId === anatomyId && practicePhase !== 'transfer') {
    steps = gasExchange;
  } else if (lesson) {
    return coachPracticeTurn(lesson, 'Teach me the basics.', 'tutorial');
  } else {
    steps = [
      {label:'Battery',text:'The battery supplies voltage. It pushes electric charges around a complete loop.'},
      {label:'Path',text:'Follow one wire from the battery, through both resistors, and back to the battery. There is no branch where current can split.'},
      lessonId === switchesId
        ? {label:'Switch',text:'Opening the switch breaks the path. Current stops everywhere in the loop, even on the battery side of the break.'}
        : {label:'Current',text:'Current is the amount of charge passing a point each second. The same amount passes A and B. Resistance changes the rate throughout the whole loop.'},
    ];
  }
  showStep(0);
}

function handleHelp(text) {
  const command = text.toLowerCase().replace(/[.,!?]/g,'').trim();
  const forward = /^(?:(?:okay|ok|please|hey|pip|can (?:you|we)|could (?:you|we)|let['’]s) )*(?:(?:move|go|take me|skip)(?: on| ahead)?(?: to)?(?: the)? |show me (?:the )?)?(?:next(?: (?:step|one|part|thing|slide|topic|question|example))?|go on|keep going|move on|continue|go ahead|try a new case)(?: please)?$/.test(command);
  const back = /^(?:go |move )?(?:back|previous)(?: step| one)?$/.test(command);
  if (explorations.length) {
    if (/^(?:(?:go )?back to (?:the )?(?:lesson|question|tutorial|quiz)|return to (?:the )?lesson|resume(?: lesson)?|close diagram|done)$/.test(command)) resumeLesson();
    else if (back) previousVisual();
    else if (forward) {
      const followup = explorations.at(-1).visual.followups[0];
      void explore(followup || 'Show another example of that idea.');
    } else if (command === 'repeat') say(caption);
    else if (!testDriveMode) void explore(text);
    return true;
  }
  if (forward && !steps && practicePhase === 'bridge') {
    startPracticeTransfer(practiceLessons.get(lessonId));
    return true;
  }
  if (forward && !steps && stage === 'compare' && !practiceLessons.has(lessonId)) {
    startTransfer();
    return true;
  }
  if (forward && !steps && !offering && active && aiAvailable && !testDriveMode) {
    void explore('Show me a new example related to this topic.');
    return true;
  }
  if (offering && /^(yes|yeah|okay|sure|yep|ok|please|go ahead|show me|start|let’s do it)\b/.test(command)) {
    beginTutorial();
    return true;
  }
  if ((offering || steps) && /^(no|no thanks|keep trying|back to the question|close tutorial|done|skip)$/.test(command)) {
    returnToQuestion();
    return true;
  }
  if (steps && (forward || back || command === 'repeat')) {
    const next = stepIndex + (command === 'repeat' ? 0 : /back|previous/.test(command) ? -1 : 1);
    if (next >= steps.length) returnToQuestion();
    else showStep(Math.max(0, next));
    return true;
  }
  if (/\b(?:quick tutorial|show me a tutorial|start the tutorial)\b/.test(command)) {
    beginTutorial();
    return true;
  }
  if (!testDriveMode && lost.test(text) && !asking.test(text)
      && !/^(?:teach me about|help me (?:understand|draw|compare)) /i.test(text)) {
    offerTutorial();
    return true;
  }
  return false;
}

function updateGuestBanner() {
  if (!testDriveMode) return;
  const custom = guestBannerText({guestOnlyHost});
  const textEl = $('test-drive-banner-text');
  const signIn = $('guest-sign-in');
  const suffix = $('test-drive-banner-suffix');
  if (custom && textEl) {
    textEl.textContent = custom;
    signIn?.setAttribute('hidden', '');
    suffix?.setAttribute('hidden', '');
  } else {
    signIn?.removeAttribute('hidden');
    suffix?.removeAttribute('hidden');
  }
}

function applyGuestTextInputMode() {
  if (!testDriveMode) {
    $('lab')?.classList.remove('guest-text-only');
    answer.placeholder = 'Answer or ask Pip to draw something';
    return;
  }
  $('lab')?.classList.add('guest-text-only');
  muted = true;
  mic = false;
  voice.stop();
  recorder.close();
  $('input-level').hidden = true;
  answer.placeholder = guestInputPlaceholder();
  const sendBtn = $('send');
  if (sendBtn) sendBtn.textContent = guestSendButtonLabel();
  const hint = $('answer-hint');
  if (hint) hint.textContent = guestAnswerHint();
  paintVoice();
}

function openLessonShell(id, {allowReopen = false} = {}) {
  if (sessionStartGate.isLocked()) return false;
  if (active && !allowReopen) return false;
  if (active && allowReopen) {
    active = false;
    started = false;
  }
  interrupt();
  started = false;
  lessonId = id;
  $('dashboard').hidden = true;
  setHomeShellInert(true);
  $('lab').hidden = $('lab-footer').hidden = false;
  if (testDriveMode) {
    $('session').textContent = 'End guest demo';
    $('session').disabled = true;
  }
  stage = id === switchesId ? 'open' : 'predict';
  presentation = undefined;
  practicePhase = 'first';
  branchOpen = false;
  answer.value = '';
  $('last-heard').textContent = '';
  $('feedback').textContent = '';
  caption = '';
  $('test-drive-banner').hidden = !testDriveMode;
  updateGuestBanner();
  applyGuestTextInputMode();
  const openedPractice = practiceLessons.get(id);
  if (openedPractice && !testDriveMode) {
    setCaption('Read the question below, then press Start session to answer.', 'What to do');
  } else {
    setCaption(testDriveMode
      ? guestOpenCaption()
      : 'Start a session, then speak or type when Pip is ready.');
  }
  updateGuestCircuitHint();
  draw();
  $('session').focus();
  return true;
}

async function selectLesson(id, lesson, illustration) {
  if (!signedInUser) {
    account.showAccount(lesson, illustration);
    return;
  }
  if (!(await requestPrivacyAcknowledgement())) return;
  testDriveMode = false;
  $('test-drive-banner').hidden = true;
  if (!openLessonShell(id)) return;
}

function setMainHeadlineVisible(visible) {
  const h1 = document.querySelector('main > h1');
  if (h1) h1.hidden = !visible;
  const intro = $('page-intro');
  if (intro) intro.hidden = !visible;
}

/** Keep catalog/home out of the accessibility tree while the lab is showing (focus stays in #lab). */
function setHomeShellInert(inert) {
  const dash = $('dashboard');
  if (dash) {
    if (inert) {
      dash.setAttribute('aria-hidden', 'true');
      dash.inert = true;
    } else {
      dash.removeAttribute('aria-hidden');
      dash.inert = false;
    }
  }
  for (const el of [document.querySelector('main > h1'), $('page-intro')]) {
    if (!el) continue;
    if (inert) {
      el.setAttribute('aria-hidden', 'true');
      el.inert = true;
    } else if (!el.hidden) {
      el.removeAttribute('aria-hidden');
      el.inert = false;
    }
  }
}

function setPublicShellMode(publicHome) {
  const accountOpen = $('account-open');
  if (accountOpen) accountOpen.hidden = publicHome || guestOnlyHost;
}

let guestOnlyLessonGateTarget = null;

function showBuildEventUnavailableGate(lesson) {
  const dialog = $('guest-only-lesson-dialog');
  const body = $('guest-only-lesson-body');
  const title = $('guest-only-lesson-title');
  const signInBtn = $('guest-only-lesson-sign-in');
  const guestBtn = $('guest-only-lesson-guest');
  if (!dialog || !body) return;
  guestOnlyLessonGateTarget = null;
  if (title) title.textContent = 'Build event \u00b7 Simulations unavailable';
  body.textContent = `Build-specific construction and design simulations are not currently implemented. ${lesson.event} \u00b7 ${lesson.title} is listed for reference. Try Series Circuits for Pip\u2019s interactive Circuit Lab demo.`;
  if (signInBtn) signInBtn.hidden = true;
  if (guestBtn) guestBtn.hidden = false;
  dialog.showModal();
}

function showGuestOnlyLessonGate(lesson) {
  const dialog = $('guest-only-lesson-dialog');
  const body = $('guest-only-lesson-body');
  const title = $('guest-only-lesson-title');
  const signInBtn = $('guest-only-lesson-sign-in');
  const guestBtn = $('guest-only-lesson-guest');
  if (!dialog || !body) return;
  guestOnlyLessonGateTarget = lesson;
  if (guestOnlyHost) {
    if (title) title.textContent = 'Sign-in not available here';
    body.textContent = `${lesson.event} · ${lesson.title} needs the full Pip server with accounts. This preview supports the Series Circuits guest demo only.`;
    if (signInBtn) signInBtn.hidden = true;
    if (guestBtn) guestBtn.hidden = false;
  } else {
    if (title) title.textContent = 'Guest demo: Series Circuits only';
    body.textContent = `${lesson.event} · ${lesson.title} is not available without signing in. Sign in to practice on this server, or try the Series Circuits guest demo.`;
    if (signInBtn) signInBtn.hidden = false;
    if (guestBtn) guestBtn.hidden = false;
  }
  dialog.showModal();
}

function signedOutHomeHandlers() {
  return {
    guestOnlyHost,
    registrationOpen: account.isRegistrationOpen?.() ?? false,
    onGuestCircuit: () => void beginGuestCircuitDemo(),
    onSignIn: () => {
      if (!guestOnlyHost) account.showAccount();
    },
    onCreateAccount: () => {
      if (!guestOnlyHost) account.showCreateAccount();
    },
    onPrivacy: () => { void showPrivacyDialog({gate: false}); },
    onSignInLesson: (lesson) => {
      showGuestOnlyLessonGate(lesson);
    },
    onBuildEventUnavailable: (lesson) => {
      showBuildEventUnavailableGate(lesson);
    },
  };
}

function showBootstrapError(message) {
  hideExploration();
  testDriveMode = false;
  $('test-drive-banner').hidden = true;
  active = false;
  $('lab').hidden = $('lab-footer').hidden = true;
  $('dashboard').hidden = false;
  setMainHeadlineVisible(false);
  setPublicShellMode(false);
  const section = document.createElement('section');
  section.className = 'welcome landing-signed-out';
  section.setAttribute('aria-label', 'Connection problem');
  const p = document.createElement('p');
  p.textContent = message;
  const actions = document.createElement('div');
  actions.className = 'landing-actions';
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'primary landing-cta';
  retry.textContent = 'Try again';
  retry.addEventListener('click', () => { void account.retryBootstrap(); });
  actions.append(retry);
  section.append(p, actions);
  $('dashboard').replaceChildren(section);
}

function showLanding() {
  if (testDriveMode || guestEntryInFlight || guestHashActive()) return;
  hideExploration();
  testDriveMode = false;
  resetTestDriveAcknowledgement();
  setGuestHash(false);
  $('test-drive-banner').hidden = true;
  active = false;
  voice.stop();
  interrupt();
  $('lab').hidden = $('lab-footer').hidden = true;
  $('dashboard').hidden = false;
  setMainHeadlineVisible(false);
  setPublicShellMode(true);
  drawSignedOutHome($('dashboard'), signedOutHomeHandlers());
}

async function loadGuestConfig() {
    aiAvailable = false;
  browserSpeechRecognitionAllowed = false;
  $('ai-notice').hidden = true;
  try {
    const response = await fetch('/api/guest/config');
    if (!response.ok) return;
    const config = await response.json();
    aiAvailable = Boolean(config.aiAvailable);
    applyFeedbackReportConfig(config);
    $('ai-notice').hidden = !aiAvailable;
    $('ai-notice').textContent = aiAvailable
      ? 'Guest mode: optional AI may interpret explanations. Meters are always calculated locally.'
      : 'Guest mode: local rules only. Meters are calculated locally.';
  } catch {
  }
}

async function startGuestSessionBody() {
  active = started = true;
  stage = lessonId === switchesId ? 'open' : 'predict';
  presentation = undefined;
  practicePhase = 'first';
  answer.value = '';
  $('feedback').textContent = '';
  $('last-heard').textContent = '';
  $('session').textContent = 'End guest demo';
  $('session').disabled = false;
  answer.disabled = false;
  $('send').disabled = false;
  $('replay').disabled = true;
  audio = false;
  applyGuestTextInputMode();
  clearGuestDialogue();
  $('feedback').textContent = '';
  paintVoice();
  paintStatus('idle');
  draw();
  deliverGuestTutorText(predictions[stage] || predictions.predict, {asPrompt: true});
}

function clearGuestLabChrome() {
  $('last-heard').textContent = '';
  clearGuestDialogue();
  $('feedback').textContent = '';
  setCaption('Start a session to explore the circuit with me.');
  paintStatus('idle');
  $('lab').hidden = $('lab-footer').hidden = true;
  $('lab')?.classList.remove('guest-text-only');
  setHomeShellInert(false);
}

function teardownGuestDemoUi() {
  testDriveMode = false;
  $('test-drive-banner').hidden = true;
  active = false;
  started = false;
  voice.stop();
  interrupt();
  clearGuestLabChrome();
}

async function beginGuestCircuitDemo({fromRoute = false} = {}) {
  if (signedInUser) return;
  if (testDriveMode && active && guestHashActive() && !fromRoute) return;
  guestEntryInFlight = true;
  try {
    if (!fromRoute) setGuestHash(true);
    else if (!guestHashActive()) setGuestHash(true, {replace: true});
    if (!(await requestTestDriveAcknowledgement())) {
      setGuestHash(false);
      return;
    }
    testDriveMode = true;
    lessonId = seriesId;
    $('test-drive-banner').hidden = false;
    $('lab-footer').hidden = false;
    if (!openLessonShell(seriesId, {allowReopen: fromRoute})) {
      testDriveMode = false;
      setGuestHash(false);
      return;
    }
    await loadGuestConfig();
    await startGuestSessionBody();
  } finally {
    guestEntryInFlight = false;
  }
}

function endGuestDemoFromHistory() {
  resetTestDriveAcknowledgement({clearTabAck: true});
  setGuestNoticeAckedInTab(false);
  teardownGuestDemoUi();
  setHomeShellInert(false);
  $('dashboard').hidden = false;
  setMainHeadlineVisible(false);
  setPublicShellMode(true);
  drawSignedOutHome($('dashboard'), signedOutHomeHandlers());
  if (!started) draw();
}

function endGuestDemo() {
  resetTestDriveAcknowledgement({clearTabAck: true});
  setGuestNoticeAckedInTab(false);
  teardownGuestDemoUi();
  setGuestHash(false);
  hideExploration();
  setHomeShellInert(false);
  $('dashboard').hidden = false;
  setMainHeadlineVisible(false);
  setPublicShellMode(true);
  drawSignedOutHome($('dashboard'), signedOutHomeHandlers());
  if (!started) draw();
}

function practicePrompt(lesson) {
  return `${lesson.setup} ${lesson.question}`;
}

function drawPractice(lesson) {
  const secondRound = practicePhase === 'transfer' || practicePhase === 'complete';
  const challenge = secondRound ? lesson.transfer || lesson : lesson;
  $('scene-title').textContent = secondRound ? 'Apply it to a new case' : lesson.title;
  $('scene-detail').textContent = challenge.setup;
  $('diagram-frame').hidden = secondRound || !drawEvidence($('diagram'), lesson.id, branchOpen);
  const parallel = !secondRound && lesson.id === 'circuit-lab-b';
  const controls = $('controls');
  controls.dataset.layout = 'practice';
  controls.replaceChildren();
  const review = $('review');
  review.replaceChildren();
  review.hidden = true;
  const question = $('description');
  const showChallenge = practicePhase === 'first' || practicePhase === 'transfer';
  question.hidden = !showChallenge;
  question.textContent = challenge.question;
  if (active && showChallenge) {
    controls.append(...challenge.choices.map((choice, index) =>
      button(`${'ABC'[index]}. ${choice}`, () => submitPractice(lesson, index))));
    if (aiAvailable) controls.append(button('Ask for a hint', () => coachPracticeTurn(lesson, 'Give me a hint.')));
  } else if (showChallenge && !active) {
    const preview = document.createElement('p');
    preview.className = 'muted';
    preview.textContent = `Press Start session to answer. Choices: ${challenge.choices.map((choice, index) => `${'ABC'[index]}. ${choice}`).join(' · ')}`;
    controls.append(preview);
  } else if (practicePhase === 'bridge' || practicePhase === 'complete') {
    review.hidden = false;
    const heading = document.createElement('strong');
    heading.textContent = practicePhase === 'complete' ? 'Lesson complete' : 'Explanation';
    const explanation = document.createElement('p');
    explanation.textContent = challenge.explanation;
    review.append(heading, explanation);
    if (parallel) {
      const readings = document.createElement('p');
      readings.setAttribute('role', 'status');
      readings.textContent = `Branch A: 0.50 A · Branch B: ${branchOpen ? '0.00' : '0.50'} A · Battery: ${branchOpen ? '0.50' : '1.00'} A`;
      review.append(readings);
      controls.append(button(branchOpen ? 'Reconnect branch B' : 'Disconnect branch B', () => {
        branchOpen = !branchOpen;
        draw();
      }));
    }
    if (practicePhase === 'bridge') {
      controls.append(button('Try a new case', () => startPracticeTransfer(lesson), {primary:true}));
    }
  }
  paintVoice();
}

function startPracticeTransfer(lesson) {
  if (!active || practicePhase !== 'bridge') return;
  interrupt();
  practicePhase = 'transfer';
  draw();
  say(practicePrompt(lesson.transfer));
}

function submitPractice(lesson, choice) {
  if (!lessonAccess() || !active || !['first', 'transfer'].includes(practicePhase)) return;
  if (!testDriveMode) hostedVoice.wake();
  interrupt();
  const challenge = practicePhase === 'transfer' ? lesson.transfer : lesson;
  if (!Number.isInteger(choice) || choice < 0 || choice >= challenge.choices.length) {
    choice = -1;
  }
  if (choice !== challenge.correct) {
    if (++misses >= 2) return offerTutorial();
    say(choice < 0
      ? 'Say A, B, or C, or choose an answer on screen.'
      : 'Try again. What does the information in the setup tell you?');
    return;
  }

  if (practicePhase === 'first' && lesson.transfer) {
    practicePhase = 'bridge';
  } else {
    practicePhase = 'complete';
    active = false;
    voice.stop();
    if (!testDriveMode) account.saveProgress({lessonId:lesson.id});
  }
  draw();
  const tail = practicePhase === 'bridge'
    ? (testDriveMode ? '' : ' Say “next” to try a new case.')
    : '';
  say(challenge.explanation + tail);
}

async function coachPracticeTurn(lesson, text, mode = 'answer') {
  const challenge = currentChallenge();
  interrupt();
  paintStatus('thinking');
  const controller = new AbortController();
  turn = controller;
  paintVoice();
  try {
    const response = await fetch(coachApiPath(), {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({lessonId:lesson.id, round:practicePhase === "transfer" ? "transfer" : "first", answer:text, mode, previous:previousHelp}),
      signal:controller.signal,
    });
    if (response.status === 401) {
      location.reload();
      return;
    }
    if (!response.ok) throw new Error('Tutor unavailable');
    const result = await response.json();
    if (controller.signal.aborted || !active) return;
    if (mode === 'tutorial') {
      steps = result.steps || basicSteps(challenge);
      showStep(0);
    } else if (mode === 'answer') {
      const resolved = Number.isInteger(result.choice)
        ? resolveCoachChoice(text, challenge.choices, result.choice)
        : null;
      if (resolved !== null) submitPractice(lesson, resolved);
      else if (result.offer) {
        offerTutorial(result.hint === 'Want a quick tutorial?' ? '' : result.hint);
      } else {
        previousHelp = result.hint || challenge.explanation;
        if (lesson.id === anatomyId && practicePhase !== 'transfer' && result.focus >= 0 && result.focus < 3) {
          steps = gasExchange;
          showStep(result.focus, previousHelp);
        } else {
          offering = false;
          helpButtons();
          say(previousHelp);
        }
      }
    } else if (result.offer) {
      offerTutorial(result.hint === 'Want a quick tutorial?' ? '' : result.hint);
    } else {
      previousHelp = result.hint || challenge.explanation;
      if (lesson.id === anatomyId && practicePhase !== 'transfer' && result.focus >= 0 && result.focus < 3) {
        steps = gasExchange;
        showStep(result.focus, previousHelp);
      } else {
        offering = false;
        helpButtons();
        say(previousHelp);
      }
    }
  } catch {
    if (controller.signal.aborted || !active) return;
    if (mode === 'tutorial') {
      steps = basicSteps(challenge);
      showStep(0);
    } else say(challenge.explanation);
  } finally {
    if (turn === controller) { turn = undefined; paintVoice(); }
  }
}

function scene() {
  if (stage === 'transfer') return {voltage:9, first:30, second:15, mode:'transfer'};
  if (['open', 'switch'].includes(stage)) return {voltage:6, first:10, second:20, mode:'switch', switchOpen};
  return {voltage, first:swapped ? second : first, second:swapped ? first : second, mode:'series', probeB};
}

function describe(circuit) {
  const layout = circuit.mode === 'transfer' ? 'B is on the left wire and A is on the right wire.'
    : circuit.mode === 'switch' ? `The switch is ${switchOpen ? 'open' : 'closed'}.`
    : `A is between the resistors. B is ${probeB || 'after'} the second resistor.`;
  return `${circuit.voltage} volt battery, with ${circuit.first} and ${circuit.second} ohm resistors in one series loop. ${layout}`;
}

function draw() {
  resetHelp();
  helpButtons();
  const recap = stage === 'recap';
  const lesson = practiceLessons.get(lessonId);
  $('lesson-event-title').textContent = lesson?.event || 'Circuit Lab';
  const link = $('lesson-resource');
  link.hidden = false;
  link.href = lesson?.url || 'https://www.soinc.org/circuit-lab-b';
  $('session').disabled = requestingMic || (testDriveMode && !active);
  $('session').textContent = testDriveMode ? 'End guest demo'
    : active ? 'End session' : started ? 'Start over' : 'Start session';
  answer.disabled = !active;
  $('send').disabled = !active || Boolean(turn) || status === 'thinking';
  if (lesson) {
    drawPractice(lesson);
    return;
  }
  if (testDriveMode && !lesson) {
    $('lab')?.classList.toggle('lab-clarifying-prediction', predictionClarifying && stage === 'predict');
  }
  const stageTitle = compareReconsidering && stage === 'compare'
    ? 'Revise your prediction'
    : titles[stage];
  $('scene-title').textContent = presentation?.title || stageTitle;
  $('scene-detail').textContent = presentation?.detail || examples[stage] || ({
    compare: 'Change the resistance and compare the two live readings.',
    switch: 'Toggle the switch and observe both meters.',
    recap: 'Review the result and keep practicing.',
  })[stage];
  $('diagram-frame').hidden = recap;
  $('review').hidden = !recap;
  const controls = $('controls');
  delete controls.dataset.layout;
  controls.replaceChildren();
  if (recap) {
    drawReview(controls);
    $('description').hidden = true;
  } else {
    const circuit = scene();
    renderDiagram($('diagram'), {
      ...circuit, showMeters: stage === 'compare' || stage === 'switch',
      highlight: presentation?.focus || (stage === 'compare' ? swapped ? 'first' : 'second'
        : stage === 'switch' ? 'switch' : undefined),
    });
    $('description').textContent = describe(circuit);
    $('description').hidden = !showingDescription;
    if (stage === 'compare') {
      const label = document.createElement('span');
      label.className = 'action-label';
      label.textContent = swapped ? 'Original resistor 2 (now first)' : 'Resistor 2';
      const values = [...new Set([10, 20, 30, second])].sort((a, b) => a - b);
      controls.append(label, ...values.map(value =>
        button(`${value} Ω`, () => changeResistance(value), {pressed: value === second})));
      controls.append(button('Swap resistors', swapResistors));
      controls.append(button('Try a fresh circuit', startTransfer, {primary:true}));
    }
    if (stage === 'switch') {
      controls.append(button(switchOpen ? 'Close switch' : 'Open switch', () => setSwitch(!switchOpen), {primary:true}));
    }
    if (!started && savedProgress?.seriesApplied && !savedProgress.switchApplied) {
      controls.append(button('Resume with switches', () => startSession(true), {primary:true}));
    }
    if (!testDriveMode) {
      controls.append(button(showingDescription ? 'Hide description' : 'Describe diagram', () => {
        showingDescription = !showingDescription;
        $('description').hidden = !showingDescription;
        const control = controls.lastElementChild;
        control.textContent = showingDescription ? 'Hide description' : 'Describe diagram';
        control.setAttribute('aria-expanded', showingDescription);
      }));
      controls.lastElementChild.setAttribute('aria-expanded', showingDescription);
      controls.lastElementChild.setAttribute('aria-controls', 'description');
    }
  }
  updateGuestCircuitHint();
  updateCircuitReading();
  paintVoice();
}

function drawReview(controls) {
  const review = $('review');
  review.replaceChildren();
  const learned = seriesFollowup ? switchApplied : applied;
  const concept = seriesFollowup ? 'An open switch breaks the only path, so both meters read 0 A.'
    : 'Current is equal at both points in a single series loop.';
  for (const [heading, text] of [
    [learned ? 'Applied once' : 'Keep practicing', learned ? concept : 'Try a fresh prediction and explain the current path.'],
    ['Next up', seriesFollowup ? 'Return to series current and practice on a fresh circuit.'
      : applied ? 'Recall series current, then predict what happens when a switch opens.'
      : 'Practice series current by comparing both meters again.'],
  ]) {
    const card = document.createElement('div');
    card.className = 'review-card';
    const title = document.createElement('strong');
    title.textContent = heading;
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    card.append(title, paragraph);
    review.append(card);
  }
  const details = document.createElement('details');
  details.hidden = true;
  const summary = document.createElement('summary');
  summary.textContent = 'Circuit rule';
  const paragraph = document.createElement('p');
  paragraph.textContent = seriesFollowup
    ? 'With the switch closed, 6 V ÷ (10 Ω + 20 Ω) = 0.20 A. With the switch open, both meters read 0.00 A.'
    : 'In one closed loop, I = V ÷ (R₁ + R₂). With 6 V and 30 Ω total resistance, both meters read 0.20 A.';
  details.append(summary, paragraph);
  review.append(details);
  controls.append(button('Open review card', () => {
    details.hidden = false;
    details.open = true;
    summary.focus();
  }), button('Start next session', () => startSession(!seriesFollowup && applied), {primary:true}));
}

function resetUnclearAttempts(forStage) {
  if (forStage) unclearAttempts[forStage] = 0;
  else unclearAttempts = { predict: 0, transfer: 0, open: 0, compare: 0 };
  if (!forStage || forStage === 'predict') predictionClarifying = false;
  if (!forStage || forStage === 'compare') compareReconsidering = false;
}

async function startSession(next = false) {
  if (!signedInUser) return;
  const acquired = sessionStartGate.tryAcquire();
  if (!acquired.acquired) return;
  const {attemptId, epoch} = acquired;
  const generation = accountGeneration;

  requestingMic = true;
  $('session').disabled = true;

  let micReady = false;
  const canTouchUi = () => sessionStartupStillValid(attemptId, epoch, generation);
  try {
    if (!(await requestPrivacyAcknowledgement())) return;
    if (!canTouchUi()) return;

    interrupt();
    const wake = hostedVoice.wake();
    $('feedback').textContent = 'Waiting for microphone permission…';

    await configReady;
    if (!canTouchUi()) return;
    if (recorderAvailable) {
      await recorder.open();
    } else if (voice.supported) {
      $('feedback').textContent =
        'Browser voice typing is on. Your browser (not Pip) may send audio to its speech service. You can type your answer instead at any time.';
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
    } else if (canTouchUi()) {
      $('feedback').textContent =
        'Voice input is not available on this site (hosted transcription and browser voice typing are off). Type your answer in the box below.';
    }
    await wake;
    if (!canTouchUi()) return;
    micReady = true;
  } catch (error) {
    if (canTouchUi()) {
      $('feedback').textContent = error.name === 'NotAllowedError' ? 'Allow microphone access in site settings.' : 'Could not start the microphone. Check your input device and try again.';
    }
    return;
  } finally {
    const ownedUi = canTouchUi();
    if (sessionStartGate.release(attemptId)) {
      requestingMic = sessionStartGate.isLocked();
    }
    if (ownedUi && !micReady && generation === accountGeneration && !active) {
      $('session').disabled = false;
    }
  }
  if (!micReady || generation !== accountGeneration || !signedInUser) return;
  muted = false;
  active = started = true;
  const lesson = practiceLessons.get(lessonId);
  if (lesson) {
    practicePhase = 'first';
    branchOpen = false;
    answer.value = '';
    $('feedback').textContent = '';
    draw();
    say(practicePrompt(lesson));
    return;
  }
  if (next) lessonId = switchesId;
  next ||= lessonId === switchesId;
  seriesFollowup = next;
  switchApplied = false;
  transferAttempted = false;
  switchAttempted = false;
  if (!next) applied = false;
  stage = next ? 'open' : 'predict';
  resetUnclearAttempts();
  presentation = undefined;
  voltage = 6;
  first = 10;
  second = 20;
  swapped = false;
  probeB = undefined;
  switchOpen = false;
  answer.value = '';
  $('feedback').textContent = '';
  draw();
  say(predictions[stage], true);
}

function endSession() {
  active = false;
  voice.stop();
  interrupt();
  const lesson = practiceLessons.get(lessonId);
  if (lesson) {
    started = false;
    practicePhase = 'first';
    branchOpen = false;
    answer.value = '';
    setCaption('Start a session when you’re ready.');
    draw();
    return;
  }
  stage = 'recap';
  presentation = undefined;
  answer.value = '';
  $('feedback').textContent = '';
  setCaption(seriesFollowup ? 'A circuit needs a closed path for steady current.' : 'Keep tracing the path. One loop has the same current all the way around.', 'SESSION NOTE');
  draw();
  paintStatus('idle');
}

function readout() {
  return calculateCurrent(scene()).toFixed(2);
}

function changeResistance(value) {
  interrupt();
  presentation = undefined;
  second = value;
  stage = 'compare';
  draw();
  say(`The resistance changed. Both meters now read ${readout()} amperes. What stayed the same about A and B?`, true, swapped ? 'first' : 'second');
}

function swapResistors() {
  interrupt();
  presentation = undefined;
  swapped = !swapped;
  draw();
  say(`The resistors changed places. The total resistance stayed the same, so both meters still read ${readout()} amperes.`, true);
}

function startTransfer() {
  interrupt();
  resetUnclearAttempts();
  presentation = undefined;
  stage = 'transfer';
  $('feedback').textContent = '';
  draw();
  say(predictions.transfer, true);
  answer.focus();
}

function setSwitch(open, proposal) {
  interrupt();
  stage = 'switch';
  switchOpen = open;
  applyPresentation(proposal);
  say(proposal?.reply || (open ? 'The break stops the current throughout the loop. Both meters read zero amperes.'
    : `There is a complete path again. Both meters read ${readout()} amperes.`), true, proposal?.focus);
}

async function handleAnswer(text, spoken = false) {
  if (spoken && testDriveMode) return;
  text = text.trim();
  if (!lessonAccess() || !active || !text) return;
  if (testDriveMode) {
    pauseInput();
    voice.stop();
    mic = false;
  }
  if (!spoken) answer.value = '';
  if (handleHelp(text)) return;
  const lesson = practiceLessons.get(lessonId);
  const diagramRequest = /\b(?:draw|diagram|visuali[sz]e|illustrate|compare|sketch|show me|picture|render|paint|start with (?:the |a )?tree|tree again|walk me through|tell me more|zoom in)\b/i.test(text);
  const circuitAction = !lesson && /(?:swap|resistor|battery|probe|switch|meter|circuit)/i.test(text)
    && /\b(?:set|change|swap|move|open|close|make|show me|describe)\b/i.test(text) && !/\b(?:draw|diagram of|compare|why|how)\b/i.test(text);
  const familiarAnatomy = lessonId === anatomyId && practicePhase === 'first'
    && /^(?:what surrounds(?: it| them| (?:the |an? )?alveol(?:i|us))?|what (?:is|are) (?:an? |the )?(?:alveol(?:i|us)|capillar(?:y|ies)))[?.!]*$/i.test(text);
  const inquiry = asking.test(text) || diagramRequest || /^(?:and |but |so |more |another |instead |imagine |suppose |describe |teach me about )/i.test(text);
  if (!testDriveMode && aiAvailable && !circuitAction && !familiarAnatomy && !/\bhint\b/i.test(text)
      && (inquiry || (steps && !/^[abc][.!]?$/i.test(text)))) return explore(text);
  if (lesson) {
    answer.value = '';
    if (asking.test(text) || lost.test(text) || isExplanatoryRequest(text)) {
      return coachPracticeTurn(lesson, text, 'question');
    }
    if (practicePhase === 'bridge') {
      if (/^(?:next|try a new case|continue)[.!]?$/i.test(text.trim())) startPracticeTransfer(lesson);
      else say('Say “next” or select Try a new case.');
      return;
    }
    const challenge = practicePhase === 'transfer' ? lesson.transfer : lesson;
    const choice = pickAnswer(text, challenge.choices);
    if (choice === -1 && aiAvailable) await coachPracticeTurn(lesson, text);
    else submitPractice(lesson, choice);
    return;
  }
  interrupt();
  $('feedback').textContent = '';
  if (/^\s*(?:wait|pause|stop)[.!]?\s*$/i.test(text) || /\b(still thinking|hold on|wait a (?:moment|second))\b/i.test(text)) {
    setCaption('Take your time.', 'TUTOR CAPTION');
    return;
  }
  if (/\b(describe (?:the )?(?:diagram|circuit)|show me where)\b/i.test(text)) {
    say(describe(scene()), true);
    return;
  }
  if (/\b(repeat|rehear)\b/i.test(text)) {
    say(caption);
    return;
  }
  if (/\b(?:ohm'?s law|calculate (?:the )?current|what is (?:current|resistance))\b/i.test(text)) {
    say('Current is the flow of electric charge. Resistance limits that flow. In a closed series loop, divide the battery voltage by the sum of its resistances to get the current in amperes.', true);
    return;
  }
  const resistance = text.match(/^(?:please\s+)?(?:(?:set|make|change)\s+(?:the\s+)?(?:second resistor|resistor (?:two|2))\s+(?:to\s+)?)?(10|20|30|ten|twenty|thirty)(?:\s*(?:Ω|ohms?))?[.!]?$/i);
  if (stage === 'compare' && resistance) {
    changeResistance(Number(resistance[1]) || {ten:10, twenty:20, thirty:30}[resistance[1].toLowerCase()]);
    return;
  }
  if (stage === 'compare' && /\b(?:swap|switch)\b.*\bresistors?\b/i.test(text)) {
    swapResistors();
    return;
  }
  const probe = text.match(/\b(?:move|put|place)\s+(?:meter\s+|probe\s+)?b\s+(before|after)\b/i);
  if (stage === 'compare' && probe) {
    probeB = probe[1].toLowerCase();
    presentation = undefined;
    draw();
    say(`B is now ${probeB} the second resistor. Its reading still matches A at ${readout()} amperes.`, true, 'b');
    return;
  }
  const toggle = text.match(/^(?:please\s+)?(open|close)\s+(?:the\s+)?switch[.!]?$/i);
  if (stage === 'switch' && toggle) {
    setSwitch(toggle[1].toLowerCase() === 'open');
    return;
  }
  const correcting = stage === 'compare' && (
    /^(?:actually|correction|i meant)\b/i.test(text)
    || /\b(?:reconsider|change my (?:mind|prediction|answer)|now i (?:think|believe)|i was wrong)\b/i.test(text)
  );
  const exploring = stage === 'compare' && !correcting;
  if (correcting) compareReconsidering = true;
  if (exploring) {
    const next = /^(?:please\s+)?(?:(?:show me|try|open|start|give me)\s+(?:the |a )?)?(?:a )?(?:fresh circuit|new circuit|next (?:activity|question))[.!]?$/i.test(text);
    if (next) {
      startTransfer();
      return;
    }
  }
  if (stage === 'switch') {
    say('Try opening or closing the switch. Watch both meters each time, then end the session for your recap.');
    return;
  }

  if (!testDriveMode) setCaption(text, 'YOU');
  paintStatus('thinking');
  $('send').disabled = true;
  const controller = new AbortController();
  turn = controller;
  paintVoice();
  const attemptStage = correcting ? 'predict' : stage;
  let result;
  try {
    const response = await fetch(diagnoseApiPath(), {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({
        answer:text, stage:exploring ? 'explore' : correcting ? 'predict' : stage,
        useAi:aiAvailable, circuit:scene(),
        unclearAttempt: Math.min((unclearAttempts[attemptStage] ?? 0) + 1, 10),
      }),
      signal: controller.signal,
    });
    if (response.status === 401) {
      location.reload();
      return;
    }
    if (response.status === 429) {
      $('feedback').textContent = 'Too many guest requests — wait about a minute, then try again.';
      paintStatus('idle');
      if (active) $('send').disabled = false;
      return;
    }
    if (!response.ok) throw new Error('Diagnosis unavailable');
    result = await response.json();
  } catch {
    if (!controller.signal.aborted) {
      $('feedback').textContent = testDriveMode
        ? 'Could not check that explanation. Verify the guest server is running and try Send again.'
        : 'Could not check that answer. Try sending it again.';
      answer.value = text;
      paintStatus('idle');
      pendingFeedbackReportMeta = null;
      feedbackReportUi?.clearReportable();
    }
    if (active) $('send').disabled = false;
    return;
  } finally {
    if (turn === controller) { turn = undefined; paintVoice(); }
    if (active && !turn) $('send').disabled = false;
  }
  if (controller.signal.aborted || !active) return;
  const {classification, presentation: proposed, source} = result;
  queueFeedbackReportMeta({
    classification,
    source,
    category: proposed?.category ?? presentation?.category,
  });
  if (testDriveMode) {
    showGuestStudentExplanation(text);
  }
  if (source) {
    $('feedback').textContent = source === 'deepseek'
      ? 'Explanation interpretation used optional cloud AI. Ampere readings are calculated by Pip’s code.'
      : 'Explanation interpretation used local rules. Ampere readings are calculated by Pip’s code.';
  }
  paintStatus('idle');
  updateCircuitReading(source);
  if (exploring) {
    if (proposed) {
      applyPresentation(proposed, true);
      say(proposed.reply || `The meters both read ${readout()} amperes. What do you notice?`, true, proposed.focus);
    } else {
      say('Try changing the second resistor, moving meter B, or opening a fresh circuit to test your prediction.');
    }
    return;
  }
  if (classification === 'unclear') {
    unclearAttempts[attemptStage] = Math.min((unclearAttempts[attemptStage] ?? 0) + 1, 10);
    if (stage === 'predict') predictionClarifying = true;
    if (correcting) compareReconsidering = true;
    if (proposed) applyPresentation(proposed);
    say(proposed?.reply || (stage === 'open' ? 'Would any current flow when the switch opens? Explain what happens to the path.'
      : 'What makes you think the readings are the same or different? Tell me what happens along the path.'), Boolean(proposed?.focus), proposed?.focus);
    return;
  }
  resetUnclearAttempts(stage);
  if (stage === 'predict' || correcting) {
    stage = 'compare';
    swapped = classification === 'near-battery';
    applyPresentation(proposed, true);
    if (proposed?.reply) say(proposed.reply, true, proposed.focus);
    else if (swapped) say('Let’s test whether position matters. I swapped the resistors without changing the total. A and B still read the same current.', true);
    else if (classification === 'uses-current') say('You predicted less current after the resistor. Let’s measure it on both sides. Both meters agree.', true);
    else say('One path means the same current at both points. The two readings let us check your prediction.', true);
  } else if (stage === 'transfer') {
    if (!transferAttempted) applied = classification === 'same-path';
    transferAttempted = true;
    if (classification === 'same-path') {
      endSession();
      say(applied ? 'You applied the one-path rule to a new circuit. Your recap is ready.'
        : 'You found the one-path rule on your retry. Try it again in another session.');
      if (applied) account.saveProgress({seriesApplied:true, switchApplied:false});
    } else {
      if (proposed) applyPresentation(proposed);
      say(proposed?.reply || 'Trace the loop from the battery back to the battery. Is there anywhere for the current to split? Make another prediction.', Boolean(proposed?.focus), proposed?.focus);
    }
  } else {
    if (!switchAttempted) switchApplied = classification === 'open-no-current';
    switchAttempted = true;
    if (classification === 'open-no-current') {
      setSwitch(true, proposed);
      if (switchApplied) account.saveProgress({seriesApplied:false, switchApplied:true});
    }
    else say(proposed?.reply || 'Trace the loop until you reach the open switch. Can charge keep circulating through a break?');
  }
}

function applyPresentation(proposal, updateScene = false) {
  presentation = proposal;
  const patch = updateScene && proposal?.scene;
  if (patch) {
    voltage = patch.voltage ?? voltage;
    if (swapped) {
      second = patch.first ?? second;
      first = patch.second ?? first;
    } else {
      first = patch.first ?? first;
      second = patch.second ?? second;
    }
    if (patch.probeB) probeB = patch.probeB === 'side' ? undefined : patch.probeB;
  }
  draw();
}

function showDashboard() {
  hideExploration();
  accountGeneration += 1;
  invalidateSessionStartup();
  testDriveMode = false;
  resetTestDriveAcknowledgement();
  setGuestHash(false);
  $('test-drive-banner').hidden = true;
  active = false;
  voice.stop();
  interrupt();
  $('lab').hidden = $('lab-footer').hidden = true;
  setHomeShellInert(false);
  $('dashboard').hidden = false;
  if (signedInUser) {
    setMainHeadlineVisible(true);
    setPublicShellMode(false);
    drawDashboard($('dashboard'), savedProgress, selectLesson, signedInUser);
  } else showLanding();
}

$('all-lessons').addEventListener('click', () => {
  if (testDriveMode) return endGuestDemo();
  showDashboard();
  // Refresh provider settings if their initial load was interrupted by navigation.
  configReady = loadConfig(accountGeneration);
  const previous = $('dashboard').querySelector(`[data-lesson-id="${lessonId}"]`);
  (previous || $('dashboard').querySelector('button'))?.focus();
});
$('session').addEventListener('click', () => {
  if (testDriveMode) return active ? endGuestDemo() : undefined;
  return active ? endSession() : startSession();
});
$('mic').addEventListener('click', () => {
  muted = !muted;
  if (muted) pauseInput();
  else resumeInput();
  if (!turn && ['listening','idle','thinking'].includes(status)) paintStatus('idle');
  paintVoice();
});
$('audio').addEventListener('click', async () => {
  audio = !audio;
  paintVoice();
  if (!audio) {
    if (['speaking','pointing'].includes(status)) {
      voice.cancelSpeech();
      hostedVoice.cancel();
      paintStatus('idle');
      resumeInput();
    }
  } else {
    await hostedVoice.wake();
    if (audio && started && caption && !turn && recorderState !== 'transcribing') say(caption);
  }
});
$('replay').addEventListener('click', async () => {
  if (!signedInUser || !audio) return;
  if (!started && hostedSpeechAvailable && hostedVoice.supported && !(await requestPrivacyAcknowledgement())) return;
  await hostedVoice.wake();
  if (!started) say('Hi, I’m Pip. Can you hear me?');
  else if (caption) say(caption);
});
$('captions').addEventListener('click', event => {
  const panel = $('caption-box');
  panel.hidden = !panel.hidden;
  event.currentTarget.setAttribute('aria-pressed', !panel.hidden);
});
answer.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    if (!$('send').disabled && active) $('turn').requestSubmit();
  }
});
$('turn').addEventListener('submit', event => {
  event.preventDefault();
  if (turn || $('send').disabled) return;
  const text = answer.value;
  if (!text.trim()) return;
  handleAnswer(text).finally(resumeInput);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseInput();
  else resumeInput();
});
window.addEventListener('pagehide', () => {
  active = false;
  accountGeneration++;
  invalidateSessionStartup();
  voice.stop();
  interrupt();
});
$('guest-only-lesson-close')?.addEventListener('click', () => {
  guestOnlyLessonGateTarget = null;
  $('guest-only-lesson-dialog')?.close();
});
$('guest-only-lesson-sign-in')?.addEventListener('click', () => {
  const lesson = guestOnlyLessonGateTarget;
  guestOnlyLessonGateTarget = null;
  $('guest-only-lesson-dialog')?.close();
  if (lesson) account.showAccount(lesson);
  else account.showAccount();
});
$('guest-only-lesson-guest')?.addEventListener('click', () => {
  guestOnlyLessonGateTarget = null;
  $('guest-only-lesson-dialog')?.close();
  void beginGuestCircuitDemo();
});

const account = setupAccount(({username, progress}, pendingLesson, meta) => {
  if (meta?.bootstrap && typeof meta.guestOnlyHost === 'boolean') {
    guestOnlyHost = meta.guestOnlyHost;
  }
  savedProgress = progress;
  if (username !== signedInUser) {
    if (username && testDriveMode) endGuestDemo();
    const signingOut = !username;
    const switchingUser = Boolean(username && signedInUser && username !== signedInUser);
    if (signingOut || switchingUser) resetPrivacyAcknowledgement();
    hostedVoice.clearCache();
    signedInUser = username;
    $('last-heard').textContent = '';
    accountGeneration += 1;
    invalidateSessionStartup();
    aiAvailable = recorderAvailable = hostedSpeechAvailable = false;
    browserSpeechRecognitionAllowed = false;
    active = false;
    voice.stop();
    interrupt();
    started = false;
    lessonId = seriesId;
    stage = 'predict';
    presentation = undefined;
    answer.value = '';
    $('feedback').textContent = '';
    paintStatus('idle');
    setCaption('Start a session to explore the circuit with me.');
    $('lab').hidden = $('lab-footer').hidden = true;
    $('dashboard').hidden = false;
    $('ai-notice').hidden = true;
    if (username) configReady = loadConfig(accountGeneration);
  }
  if (username) syncPrivacyAckForAccount(username);
  if (pendingLesson) {
    void selectLesson(pendingLesson);
    return;
  }
  if (!$('dashboard').hidden) {
    if (username) {
      setMainHeadlineVisible(true);
      drawDashboard($('dashboard'), progress, selectLesson, username);
    } else if (!guestHashActive() && !testDriveMode && !guestEntryInFlight) {
      showLanding();
    }
  }
  if (!started) draw();
}, {
  onBootstrapError(message) {
    showBootstrapError(message);
  },
  onTestDrive() {
    void beginGuestCircuitDemo();
  },
  onTestDriveEligible: isGuestCircuitLesson,
  beforeRegister: () => requestPrivacyAcknowledgement(),
});

$('guest-sign-in')?.addEventListener('click', () => {
  if (!guestOnlyHost) account.showAccount();
});

async function syncGuestRouteFromHash() {
  if (signedInUser || syncingGuestRoute) return;
  syncingGuestRoute = true;
  try {
    if (guestHashActive()) {
      if (!testDriveMode) await beginGuestCircuitDemo({fromRoute: true});
    } else if (testDriveMode) {
      endGuestDemoFromHistory();
    }
  } finally {
    syncingGuestRoute = false;
  }
}

window.addEventListener('hashchange', () => { void syncGuestRouteFromHash(); });
window.addEventListener('popstate', () => { void syncGuestRouteFromHash(); });
window.addEventListener('pageshow', (event) => {
  if (!guestHashActive() && !testDriveMode && !guestEntryInFlight) {
    setGuestNoticeAckedInTab(false);
  }
  if (event.persisted) void reconcileGuestAfterHistoryRestore();
});

async function reconcileGuestAfterHistoryRestore() {
  if (signedInUser) return;
  if (guestHashActive()) {
    if (!isGuestNoticeAckedInTab()) {
      teardownGuestDemoUi();
      testDriveMode = false;
      await beginGuestCircuitDemo({fromRoute: true});
    }
    return;
  }
  if (testDriveMode) endGuestDemoFromHistory();
}

$('dashboard').hidden = false;
initPrivacy();
feedbackReportUi = initFeedbackReportUi({
  getSnapshot: () => feedbackReportSnapshot,
  getRecipient: () => feedbackReportRecipient,
  getAppVersion: () => feedbackReportAppVersion,
});
if (guestHashActive()) void syncGuestRouteFromHash();

async function loadConfig(generation) {
  try {
    const response = await fetch('/api/config');
    if (response.status === 401) {
      if (generation === accountGeneration) location.reload();
      return;
    }
    if (!response.ok || generation !== accountGeneration) return;
    const config = await response.json();
    if (generation !== accountGeneration) return;
    aiAvailable = Boolean(config.aiAvailable);
    if (active) helpButtons();
    hostedSpeechAvailable = Boolean(config.ttsAvailable);
    recorderAvailable = Boolean(config.transcriptionAvailable);
    browserSpeechRecognitionAllowed = Boolean(config.browserSpeechRecognitionAvailable);
    applyFeedbackReportConfig(config);
    $('ai-notice').textContent = signedInProviderNotice(config);
    $('ai-notice').hidden = !signedInUser;
    paintVoice();
  } catch {
    // The browser can still use its speech adapter and the local tutor.
  }
}

new ResizeObserver(() => {
  if (cuePart) moveCue(cuePart);
}).observe($('diagram-frame'));
draw();
