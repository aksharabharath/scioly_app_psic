export function setupAccount(onChange, {onTestDrive, onTestDriveEligible} = {}) {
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
  const testDrive = $('account-test-drive');
  const testDriveNote = $('account-test-drive-note');
  let account = {username:null, progress:null};
  let creating = false;
  let registrationOpen = false;
  let busy = false;
  let revision = 0;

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
    $('account-help').textContent = registrationOpen ? 'Sign in to practice and save your progress.' : 'Use your existing account. Ask your coach if you need one.';
    signout.hidden = !signedIn;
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
  }

  function update(result) {
    if (typeof result.registrationOpen === 'boolean') registrationOpen = result.registrationOpen;
    account = result;
    render();
    onChange(account, account.username && pendingLesson);
    if (account.username) pendingLesson = undefined;
  }

  async function changeAccount(path, body) {
    if (busy) return;
    busy = true;
    const version = ++revision;
    render();
    let error;
    try {
      const result = await request(path, 'POST', body ?? {});
      form.reset();
      dialog.close();
      if (version === revision) update(result);
    } catch (cause) {
      error = cause.message;
    } finally {
      busy = false;
      render();
      if (error) message.textContent = error;
    }
  }

  let pendingLesson;
  function showAccount(lesson, illustration) {
    pendingLesson = lesson?.id;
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
    creating = false;
    form.reset();
    render();
    dialog.showModal();
    if (!account.username) username.focus();
  }
  open.addEventListener('click', () => showAccount());
  dialog.addEventListener('close', () => { pendingLesson = undefined; });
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
    changeAccount(creating ? '/register' : '/login', {username:username.value.trim(), password:password.value});
  });
  signout.addEventListener('click', () => changeAccount('/logout'));

  request('').then(result => {
    if (!revision) update(result);
  }).catch(() => {});

  return {
    showAccount,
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
