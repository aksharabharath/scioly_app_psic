/** In-memory privacy acknowledgement gate shared by concurrent callers. */
export function createPrivacyGate() {
  let acknowledged = false;
  /** @type {{ waiters: Array<(value: boolean) => void> } | null} */
  let session = null;

  function settlePending(result) {
    const current = session;
    session = null;
    if (!current) return;
    const waiters = current.waiters.splice(0);
    for (const resolve of waiters) resolve(result);
  }

  return {
    isAcknowledged() {
      return acknowledged;
    },
    hasPendingGate() {
      return session !== null;
    },
    reset() {
      acknowledged = false;
      settlePending(false);
    },
    /**
     * @returns {{ promise: Promise<boolean>, shouldOpenDialog: boolean }}
     */
    requestGated() {
      if (acknowledged) {
        return {promise: Promise.resolve(true), shouldOpenDialog: false};
      }
      if (session) {
        return {
          promise: new Promise((resolve) => {
            session.waiters.push(resolve);
          }),
          shouldOpenDialog: false,
        };
      }
      session = {waiters: []};
      const promise = new Promise((resolve) => {
        session.waiters.push(resolve);
      });
      return {promise, shouldOpenDialog: true};
    },
    /** @param {boolean} result */
    complete(result) {
      if (result) acknowledged = true;
      settlePending(result);
    },
  };
}