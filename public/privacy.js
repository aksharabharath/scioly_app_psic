import {createPrivacyGate} from './privacy-gate.mjs';

const $ = (id) => document.getElementById(id);

const gate = createPrivacyGate();
let dialog;
let continueButton;
let closeButton;

function finishGate(result) {
  gate.complete(result);
}

export function hasPrivacyAcknowledgement() {
  return gate.isAcknowledged();
}

export function resetPrivacyAcknowledgement() {
  gate.reset();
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

export function initPrivacy() {
  dialog = $('privacy-dialog');
  continueButton = $('privacy-continue');
  closeButton = $('privacy-close');
  const openButton = $('privacy-open');
  if (!dialog || !continueButton || !closeButton) return;

  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    finishGate(false);
    dialog.close();
  });

  closeButton.addEventListener('click', () => {
    finishGate(false);
    dialog.close();
  });

  continueButton.addEventListener('click', () => {
    finishGate(true);
    dialog.close();
  });

  openButton?.addEventListener('click', () => {
    showPrivacyDialog({gate: false});
  });
}