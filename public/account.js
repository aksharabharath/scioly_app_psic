import {
  probeAccountApi,
  signedOutAccountForGuestOnlyHost,
} from './host-capability.mjs';
import { clearPrivacyAckedForUser } from './privacy-account.mjs';
import { resetPrivacyAcknowledgement } from './privacy.js';

export function setupAccount(onChange, {
  onTestDrive,
  onTestDriveEligible,
  beforeRegister,
  onBootstrapError,
} = {}) {
  const $ = id => document.getElementById(id);
  const dialog = $('account-dialog');
  const form = $('account-form');
  const fields = $('account-fields');
  const username = $('username');
  const password = $('password');
  const open = $('account-open');
  const message = $('account-status');
  const submit = $('account-submit');
  const mode = $('account-mode');
  const signout = $('account-signout');
  const deleteAccount = $('account-delete');
  const testDrive = $('account-test-drive');
  const testDriveNote = $('account-test-drive-note');
  let account = {username:null, progress:null};
  let creating = false;
  let registrationOpen = false;
  let registrationMode = 'closed';
  let busy = false;
  let revision = 0;
  let guestOnlyHost = false;

  async function request(path, method = 'GET', body) {
    const options = {method};
    if (body !== undefined) {
      options.headers = {'Content-Type':'application/json'};
      options.body = JSON.stringify(body);
    }
    const response = await fetch(`/api/account${path}`, options);
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not reach your account.');
    return result;
  }

  function render() {
    const signedIn = Boolean(account.username);
    open.textContent = account.username || 'Sign in';
    $('account-title').textContent = signedIn ? 'Your account' : creating ? 'Create account' : 'Sign in';
    fields.hidden = signedIn;
    submit.hidden = signedIn;
    mode.hidden = signedIn || !registrationOpen;
    if (!signedIn && pendingLessonDetail) {
      $('account-help').textContent = `Sign in to open ${pendingLessonDetail.event} · ${pendingLessonDetail.title}. Your progress saves after you start.`;
    } else {
      $('account-help').textContent = registrationOpen
        ? (registrationMode === 'allowlist'
          ? 'Pilot sign-up: use the coach-assigned username below, then choose a password.'
          : 'Sign in to practice and save your progress.')
        : 'Sign in with your existing account. New sign-ups are closed on this site — ask a parent, guardian, or coach for help.';
    }
    signout.hidden = !signedIn;
    if (deleteAccount) deleteAccount.hidden = !signedIn;
    const showTestDrive = Boolean(pendingLesson && onTestDriveEligible?.(pendingLesson) && !signedIn);
    if (testDrive) testDrive.hidden = !showTestDrive;
    if (testDriveNote) testDriveNote.hidden = !showTestDrive;
    submit.textContent = creating ? 'Create account' : 'Sign in';
    mode.textContent = creating ? 'Back to sign in' : 'Create account';
    password.autocomplete = creating ? 'new-password' : 'current-password';
    password.minLength = creating ? 8 : 0;
    message.textContent = signedIn
      ? `Signed in as ${account.username}.`
      : '';
    submit.disabled = mode.disabled = signout.disabled = busy;
    if (deleteAccount) deleteAccount.disabled = busy;
  }

  function update(result, meta = {}) {
    if (typeof meta.guestOnlyHost === 'boolean') guestOnlyHost = meta.guestOnlyHost;
    if (typeof result.registrationOpen === 'boolean') registrationOpen = result.registrationOpen;
    if (result.registrationMode === 'open' || result.registrationMode === 'allowlist' || result.registrationMode === 'closed') {
      registrationMode = result.registrationMode;
    }
    account = result;
    render();
    onChange(account, account.username && pendingLesson, meta);
    if (account.username) pendingLesson = undefined;
  }

  async function changeAccount(path, body) {
    if (busy) return;
    busy = true;
    const version = ++revision;
    render();
    let error;
    try {
      const deletedUsername = path === '/delete' ? account.username : null;
      const result = await request(path, 'POST', body ?? {});
      form.reset();
      dialog.close();
      if (version === revision) {
        if (deletedUsername && !result.username) clearPrivacyAckedForUser(deletedUsername);
        update(result);
      }
    } catch (cause) {
      error = cause.message;
    } finally {
      busy = false;
      render();
      if (error) message.textContent = error;
    }
  }

  let pendingLesson;
  let pendingLessonDetail;
  function showAccount(lesson, illustration, {creating: startCreating = false} = {}) {
    if (guestOnlyHost && !lesson) return;
    pendingLesson = lesson?.id;
    pendingLessonDetail = lesson;
    const preview = $('lesson-preview');
    preview.hidden = !lesson;
    preview.replaceChildren();
    if (lesson) {
      preview.innerHTML = illustration();
      const title = document.createElement('strong');
      title.textContent = lesson.event + ' · ' + lesson.title;
      const detail = document.createElement('p');
      detail.textContent = lesson.setup;
      preview.append(title, detail);
    }
    creating = Boolean(startCreating);
    form.reset();
    render();
    dialog.showModal();
    if (!account.username) username.focus();
  }
  function showCreateAccount() {
    showAccount(undefined, undefined, {creating: true});
  }
  open.addEventListener('click', () => {
    if (guestOnlyHost) return;
    showAccount();
  });
  dialog.addEventListener('close', () => {
    pendingLesson = undefined;
    pendingLessonDetail = undefined;
  });
  $('account-close').addEventListener('click', () => dialog.close());
  testDrive?.addEventListener('click', () => {
    if (!pendingLesson || !onTestDriveEligible?.(pendingLesson)) return;
    const lessonId = pendingLesson;
    pendingLesson = undefined;
    dialog.close();
    onTestDrive?.(lessonId);
  });
  mode.addEventListener('click', () => {
    creating = !creating;
    password.value = '';
    render();
    username.focus();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    void (async () => {
      if (!creating) resetPrivacyAcknowledgement();
      if (creating && beforeRegister && !(await beforeRegister())) return;
      changeAccount(creating ? '/register' : '/login', {username:username.value.trim(), password:password.value});
    })();
  });
  signout.addEventListener('click', () => changeAccount('/logout'));
  deleteAccount?.addEventListener('click', () => {
    if (!account.username || busy) return;
    if (!window.confirm('Delete your account and saved progress? This cannot be undone.')) return;
    void changeAccount('/delete', {});
  });

  async function runBootstrap() {
    const probe = await probeAccountApi();
    if (probe.kind === 'guest-only') {
      if (!revision) {
        update(signedOutAccountForGuestOnlyHost(), { guestOnlyHost: true, bootstrap: true });
      }
      return;
    }
    if (probe.kind === 'unavailable') {
      onBootstrapError?.(probe.message);
      return;
    }
    if (!revision) update(probe.account, { guestOnlyHost: false, bootstrap: true });
  }

  void runBootstrap();

  return {
    showAccount,
    showCreateAccount,
    isGuestOnlyHost: () => guestOnlyHost,
    isRegistrationOpen: () => registrationOpen,
    getRegistrationMode: () => registrationMode,
    retryBootstrap: runBootstrap,
    async saveProgress(progress) {
      if (!account.username || busy) return;
      const version = revision;
      try {
        const result = await request('/progress', 'PUT', progress);
        if (version === revision) {
          const previous = account.progress;
          const saved = result.progress;
          saved.seriesApplied ||= previous.seriesApplied;
          saved.switchApplied ||= previous.switchApplied;
          saved.completedLessons = [...new Set([...previous.completedLessons, ...saved.completedLessons])];
          update(result);
        }
      } catch {
        $('feedback').textContent = 'This session is complete. Progress could not be saved to your account.';
      }
    },
  };
}
