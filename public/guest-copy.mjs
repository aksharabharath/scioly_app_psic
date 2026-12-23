/** User-visible copy for guest vs full-server hosts (driven by probeAccountApi 404). */

export function landingHeroIntroHtml(guestOnlyHost = false, registrationOpen = true, registrationMode = 'closed') {
  if (guestOnlyHost) {
    return 'Explore Division B science practice and try Pip\u2019s interactive <strong>Series Circuits</strong> experience. This preview lets you experience Pip\u2019s guest tutoring without creating an account.';
  }
  let accountLine;
  if (!registrationOpen) {
    accountLine = 'New here? Try the interactive <strong>Series Circuits</strong> guest lab—no account needed. <strong>Sign in</strong> only if you already have an account; new registrations are closed on this site.';
  } else if (registrationMode === 'allowlist') {
    accountLine = 'New here? Try <strong>Series Circuits</strong> as a guest, or <strong>create an account</strong> with the <strong>coach-assigned username</strong> for this pilot.';
  } else {
    accountLine = 'New here? Try the interactive <strong>Series Circuits</strong> guest lab first, or <strong>create an account</strong> to save progress.';
  }
  return `Browse all 23 Division B events. Circuit Lab (Series Circuits) is Pip\u2019s most developed interactive experience; sign in for saved progress, guided multiple-choice, and transfer practice on study events—not the same hands-on simulations. ${accountLine}`;
}

export function hostNoticeText(guestOnlyHost = false) {
  if (!guestOnlyHost) return '';
  return 'This is a guest-only preview. Account creation, sign-in, saved progress, and hosted voice features are available only on the full Pip server.';
}

export function landingNoteText(guestOnlyHost = false, registrationOpen = true, registrationMode = 'closed') {
  const aiNote =
    'A site host can turn on optional AI for wording; by default Pip uses built-in rules to check explanations.';
  let regNote = '';
  if (!registrationOpen) {
    regNote = ' New account creation is turned off on this server—use Series Circuits as a guest or sign in with an existing username.';
  } else if (registrationMode === 'allowlist') {
    regNote = ' Pilot registration: only coach-assigned usernames can create an account.';
  }
  if (guestOnlyHost) {
    return `Guest demo: Series Circuits only. Type your explanations. Meters use Pip\u2019s code. ${aiNote}`;
  }
  return `Guest demo: Series Circuits only. Nothing is saved to your account. Meters use Pip\u2019s code.${regNote} ${aiNote}`;
}

export function publicCatalogIntro(guestOnlyHost = false) {
  if (guestOnlyHost) {
    return 'Browse all Division B lessons below. Only Series Circuits runs on this preview host \u2014 other lessons need the full Pip server for sign-in, voice, and saved progress.';
  }
  return 'Series Circuits is Pip\u2019s most developed interactive experience (guest demo). Other signed-in study events use guided questions and transfer practice; build events are listed for reference only.';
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