/**
 * Classify GET /api/account bootstrap responses.
 * Guest-only hosts (e.g. Vercel static + guest lambdas) return 404 by design.
 */

/**
 * @typedef {{ kind: 'accounts', account: object }} AccountsProbe
 * @typedef {{ kind: 'guest-only' }} GuestOnlyProbe
 * @typedef {{ kind: 'unavailable', message: string, status?: number }} UnavailableProbe
 * @typedef {AccountsProbe | GuestOnlyProbe | UnavailableProbe} AccountProbeResult
 */

const GUEST_ONLY_ACCOUNT_PAYLOAD = {
  username: null,
  progress: null,
  registrationOpen: false,
};

/**
 * @param {typeof fetch} [fetchImpl]
 * @returns {Promise<AccountProbeResult>}
 */
export async function probeAccountApi(fetchImpl = fetch) {
  let response;
  try {
    response = await fetchImpl('/api/account', { method: 'GET' });
  } catch {
    return {
      kind: 'unavailable',
      message: 'Could not reach the server. Check your connection and try again.',
    };
  }

  if (response.status === 404) {
    return { kind: 'guest-only' };
  }

  let body;
  try {
    body = await response.json();
  } catch {
    return {
      kind: 'unavailable',
      status: response.status,
      message: 'Account service returned an unexpected response.',
    };
  }

  if (!response.ok) {
    return {
      kind: 'unavailable',
      status: response.status,
      message: typeof body?.error === 'string'
        ? body.error
        : `Account service error (${response.status}).`,
    };
  }

  return { kind: 'accounts', account: body };
}

export function signedOutAccountForGuestOnlyHost() {
  return { ...GUEST_ONLY_ACCOUNT_PAYLOAD };
}

export function isGuestOnlyProbe(result) {
  return result?.kind === 'guest-only';
}