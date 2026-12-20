/** User-visible copy for guest vs full-server hosts (driven by probeAccountApi 404). */

export function landingHeroIntroHtml(guestOnlyHost = false) {
  if (guestOnlyHost) {
    return 'Explore Division B science practice and try Pip\u2019s interactive <strong>Series Circuits</strong> experience. This preview lets you experience Pip\u2019s guest tutoring without creating an account.';
  }
  return 'Practice Division B with a tutor beside you \u2014 guided lessons, saved progress, and optional voice after you sign in. New here? Try the interactive <strong>Series Circuits</strong> lab first with no account.';
}

export function hostNoticeText(guestOnlyHost = false) {
  if (!guestOnlyHost) return '';
  return 'This is a guest-only preview. Account creation, sign-in, saved progress, and hosted voice features are available only on the full Pip server.';
}

export function landingNoteText(guestOnlyHost = false) {
  if (guestOnlyHost) {
    return 'Guest demo: Series Circuits only. Type your explanations. Meter readings are calculated by Pip\u2019s code; interpretation may use optional AI when the server is configured.';
  }
  return 'Guest demo: Series Circuits only. Nothing is saved to your account. Meter readings are calculated by Pip\u2019s code; explanation checking may use optional AI when the server is configured.';
}

export function publicCatalogIntro(guestOnlyHost = false) {
  if (guestOnlyHost) {
    return 'Browse all Division B lessons below. Only Series Circuits runs on this preview host \u2014 other lessons need the full Pip server for sign-in, voice, and saved progress.';
  }
  return 'Browse all practice lessons. Only Series Circuits is available as a guest demo; sign in for saved progress, voice, and the full Circuit Lab.';
}

export function guestBannerText({ guestOnlyHost = false } = {}) {
  if (guestOnlyHost) {
    return 'Guest demo \u2014 Series Circuits only. Your session is not saved. Type your explanations to receive feedback. Meter readings are calculated by Pip\u2019s code.';
  }
  return null; // use default HTML banner with optional sign-in
}

export function guestOpenCaption() {
  return 'Guest demo \u2014 read the prompt below, type your explanation, and press Send. Meters show calculated current in amperes (A).';
}

export function guestReadyStatusLabel() {
  return 'Ready \u2014 type your explanation';
}

export function guestInputPlaceholder() {
  return 'Type your explanation and press Send explanation';
}

export function guestSendButtonLabel() {
  return 'Send explanation';
}

export function guestAnswerHint() {
  return 'Press Send explanation when finished. Enter adds a new line.';
}