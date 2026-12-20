/** Guest demo: interactive Series Circuits (`series` lesson id). */

export const GUEST_CIRCUIT_LESSON_ID = 'series';

/** Hash route for direct links and refresh (e.g. /#guest/circuit). */
export const GUEST_CIRCUIT_HASH = '#guest/circuit';

export function isGuestCircuitLesson(lessonOrId) {
  const id = typeof lessonOrId === 'string' ? lessonOrId : lessonOrId?.id;
  return id === GUEST_CIRCUIT_LESSON_ID;
}

export function guestHashActive() {
  if (typeof location === 'undefined') return false;
  const hash = location.hash.replace(/^#/, '').replace(/^\//, '');
  return hash === 'guest/circuit' || hash === 'guest-series';
}

const GUEST_NOTICE_SESSION_KEY = 'pip.guestCircuit.noticeAck';

export function isGuestNoticeAckedInTab() {
  if (typeof sessionStorage === 'undefined') return false;
  try {
    return sessionStorage.getItem(GUEST_NOTICE_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function setGuestNoticeAckedInTab(acked) {
  if (typeof sessionStorage === 'undefined') return;
  try {
    if (acked) sessionStorage.setItem(GUEST_NOTICE_SESSION_KEY, '1');
    else sessionStorage.removeItem(GUEST_NOTICE_SESSION_KEY);
  } catch {
  }
}

/** @param {{ replace?: boolean }} [options] */
export function setGuestHash(active, { replace = false } = {}) {
  if (typeof history === 'undefined') return;
  const target = GUEST_CIRCUIT_HASH;
  const bare = `${location.pathname}${location.search}`;
  if (active) {
    if (location.hash !== target) {
      const method = replace ? 'replaceState' : 'pushState';
      history[method]({ guestCircuit: true }, '', target);
    }
  } else if (guestHashActive() || location.hash === target) {
    history.replaceState({}, '', bare);
  }
}