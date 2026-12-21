import {createPrivacyGate} from './privacy-gate.mjs';
import {isGuestNoticeAckedInTab, setGuestNoticeAckedInTab} from './guest-demo.mjs';
import {
  isPrivacyAckedForUser,
  setPrivacyAckedForUser,
} from './privacy-account.mjs';

const $ = (id) => document.getElementById(id);

const gate = createPrivacyGate();
const testDriveGate = createPrivacyGate();
/** Signed-in username for persisting acknowledgement after the user continues. */
let activeAccountUsername = null;
let dialog;
let continueButton;
let closeButton;
let testDriveDialog;
let testDriveContinue;
let testDriveClose;

function finishGate(result) {
  if (result) {
    gate.complete(true);
    if (activeAccountUsername) setPrivacyAckedForUser(activeAccountUsername);
  } else {
    gate.complete(false);
  }
}

function finishTestDriveGate(result) {
  testDriveGate.complete(result);
}

export function hasPrivacyAcknowledgement() {
  return gate.isAcknowledged();
}

/** Restore in-memory acknowledgement from persisted account state (no dialog). */
export function restorePrivacyAckForUser(username) {
  if (!username) return;
  if (isPrivacyAckedForUser(username)) gate.complete(true);
}

/** Persist current in-memory acknowledgement for a signed-in username. */
export function persistPrivacyAckForUser(username) {
  if (username && gate.isAcknowledged()) setPrivacyAckedForUser(username);
}

export function syncPrivacyAckForAccount(username) {
  if (!username) return;
  activeAccountUsername = username;
  if (isPrivacyAckedForUser(username)) {
    restorePrivacyAckForUser(username);
    return;
  }
  if (gate.isAcknowledged()) setPrivacyAckedForUser(username);
}

export function resetPrivacyAcknowledgement() {
  gate.reset();
  activeAccountUsername = null;
  if (dialog?.open) dialog.close();
}

/** Show the disclosure. When `gate` is true, returns whether the user chose continue. */
export function showPrivacyDialog({gate: gated = false} = {}) {
  if (!dialog) return Promise.resolve(!gated || gate.isAcknowledged());
  if (gated && gate.isAcknowledged()) return Promise.resolve(true);
  if (gated) {
    continueButton.textContent = 'I understand — continue';
    const {promise, shouldOpenDialog} = gate.requestGated();
    if (shouldOpenDialog) dialog.showModal();
    continueButton.focus();
    return promise;
  }
  continueButton.textContent = 'I understand';
  if (!dialog.open) dialog.showModal();
  continueButton.focus();
  return Promise.resolve(true);
}

export function requestPrivacyAcknowledgement() {
  return showPrivacyDialog({gate: true});
}

export function resetTestDriveAcknowledgement({clearTabAck = false} = {}) {
  testDriveGate.reset();
  if (clearTabAck) setGuestNoticeAckedInTab(false);
  if (testDriveDialog?.open) testDriveDialog.close();
}

export function requestTestDriveAcknowledgement() {
  if (!testDriveDialog || !testDriveContinue) return Promise.resolve(true);
  if (testDriveGate.isAcknowledged()) return Promise.resolve(true);
  if (isGuestNoticeAckedInTab()) {
    testDriveGate.complete(true);
    return Promise.resolve(true);
  }
  const {promise, shouldOpenDialog} = testDriveGate.requestGated();
  if (shouldOpenDialog) testDriveDialog.showModal();
  testDriveContinue.focus();
  return promise;
}

export function initPrivacy() {
  dialog = $('privacy-dialog');
  continueButton = $('privacy-continue');
  closeButton = $('privacy-close');
  testDriveDialog = $('test-drive-dialog');
  testDriveContinue = $('test-drive-continue');
  testDriveClose = $('test-drive-close');
  const openButton = $('privacy-open');
  if (!dialog || !continueButton || !closeButton) return;

  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    if (gate.hasPendingGate()) finishGate(false);
    dialog.close();
  });

  closeButton.addEventListener('click', () => {
    if (gate.hasPendingGate()) finishGate(false);
    dialog.close();
  });

  continueButton.addEventListener('click', () => {
    if (gate.hasPendingGate()) finishGate(true);
    dialog.close();
  });

  openButton?.addEventListener('click', () => {
    showPrivacyDialog({gate: false});
  });

  if (testDriveDialog && testDriveContinue && testDriveClose) {
    testDriveDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      if (testDriveGate.hasPendingGate()) finishTestDriveGate(false);
      testDriveDialog.close();
    });

    testDriveClose.addEventListener('click', () => {
      if (testDriveGate.hasPendingGate()) finishTestDriveGate(false);
      testDriveDialog.close();
    });

    testDriveContinue.addEventListener('click', () => {
      setGuestNoticeAckedInTab(true);
      finishTestDriveGate(true);
      testDriveDialog.close();
    });
  }
}