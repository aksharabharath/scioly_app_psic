/** Persist privacy acknowledgement per signed-in username (browser local storage). */

const STORAGE_PREFIX = "pip.privacyAck.v1.";

export function normalizePrivacyUsername(username) {
  return String(username).trim().toLowerCase();
}

function storageKey(username) {
  return `${STORAGE_PREFIX}${normalizePrivacyUsername(username)}`;
}

function defaultStorage() {
  if (typeof localStorage === "undefined") return null;
  return localStorage;
}

/**
 * @param {string} username
 * @param {Pick<Storage, 'getItem'|'setItem'|'removeItem'> | null} [storage]
 */
export function isPrivacyAckedForUser(username, storage = defaultStorage()) {
  if (!username || !storage) return false;
  try {
    return storage.getItem(storageKey(username)) === "1";
  } catch {
    return false;
  }
}

export function setPrivacyAckedForUser(username, storage = defaultStorage()) {
  if (!username || !storage) return;
  try {
    storage.setItem(storageKey(username), "1");
  } catch {
    /* quota / private mode */
  }
}

export function clearPrivacyAckedForUser(username, storage = defaultStorage()) {
  if (!username || !storage) return;
  try {
    storage.removeItem(storageKey(username));
  } catch {
    /* ignore */
  }
}