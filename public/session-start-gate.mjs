/**
 * Single-flight guard for Circuit Lab session startup (privacy, mic, voice init).
 * Dependency-free; safe for Node tests and browser import.
 */
export function createSessionStartGate() {
  /** @type {number | null} */
  let ownerAttemptId = null;
  let nextAttemptId = 0;
  let accountEpoch = 0;

  return {
    isLocked() {
      return ownerAttemptId !== null;
    },
    getAccountEpoch() {
      return accountEpoch;
    },
    /**
     * @returns {{ acquired: true, attemptId: number, epoch: number } | { acquired: false }}
     */
    tryAcquire() {
      if (ownerAttemptId !== null) return {acquired: false};
      nextAttemptId += 1;
      const attemptId = nextAttemptId;
      ownerAttemptId = attemptId;
      return {acquired: true, attemptId, epoch: accountEpoch};
    },
    isCurrent(attemptId, epoch) {
      return ownerAttemptId === attemptId && epoch === accountEpoch;
    },
    /** Release the lock only if this attempt still owns it. */
    release(attemptId) {
      if (ownerAttemptId !== attemptId) return false;
      ownerAttemptId = null;
      return true;
    },
    /** Invalidate account epoch and clear any in-flight startup (sign-out, dashboard, etc.). */
    reset() {
      accountEpoch += 1;
      ownerAttemptId = null;
    },
  };
}