// Server configuration decides whether this instance accepts registrations.
// Request headers cannot switch a public instance to private mode.

/** Same character rules as accounts.mjs username validation. */
export const REGISTRATION_USERNAME_PATTERN = /^[A-Za-z0-9_-]{3,32}$/;

export const MAX_REGISTRATION_ALLOWLIST_SIZE = 50;

/** True when CIRCUIT_LAB_HTTPS_ORIGIN points at a public HTTPS proxy (not Tailscale Serve). */
export function isPublicHttpsDemo(httpsOrigin) {
  if (!httpsOrigin) return false;
  const proxy = new URL(httpsOrigin);
  if (proxy.protocol !== 'https:') throw new Error('Expected an HTTPS proxy origin');
  return !proxy.hostname.endsWith('.ts.net');
}

/**
 * @returns {'closed' | 'open' | 'allowlist'}
 */
export function resolveRegistrationMode({ httpsOrigin, registrationEnv } = {}) {
  const env = (registrationEnv ?? process.env.CIRCUIT_LAB_REGISTRATION ?? '').trim().toLowerCase();
  if (env === 'closed') return 'closed';
  if (env === 'open') return 'open';
  if (env === 'allowlist') return 'allowlist';
  return isPublicHttpsDemo(httpsOrigin) ? 'closed' : 'open';
}

/**
 * @param {string | undefined} allowlistEnv
 * @returns {Set<string> | null} null when missing, invalid, or over cap (fail closed).
 */
export function parseRegistrationAllowlist(allowlistEnv) {
  const raw = (allowlistEnv ?? process.env.CIRCUIT_LAB_REGISTRATION_ALLOWLIST ?? '').trim();
  if (!raw) return null;
  const set = new Set();
  for (const part of raw.split(',')) {
    const name = part.trim().toLowerCase();
    if (!name) continue;
    if (!REGISTRATION_USERNAME_PATTERN.test(name)) return null;
    set.add(name);
    if (set.size > MAX_REGISTRATION_ALLOWLIST_SIZE) return null;
  }
  if (set.size === 0) return null;
  return set;
}

/**
 * @returns {{ mode: 'closed' | 'open' | 'allowlist', registrationOpen: boolean, allowlist: Set<string> | null }}
 */
export function resolveRegistrationPolicy({
  httpsOrigin,
  registrationEnv,
  allowlistEnv,
} = {}) {
  const mode = resolveRegistrationMode({ httpsOrigin, registrationEnv });
  if (mode === 'allowlist') {
    const allowlist = parseRegistrationAllowlist(allowlistEnv);
    if (!allowlist) {
      return { mode: 'closed', registrationOpen: false, allowlist: null };
    }
    return { mode: 'allowlist', registrationOpen: true, allowlist };
  }
  if (mode === 'open') {
    return { mode: 'open', registrationOpen: true, allowlist: null };
  }
  return { mode: 'closed', registrationOpen: false, allowlist: null };
}

/**
 * Whether the UI may offer account creation. True for open or a valid allowlist.
 */
export function resolveRegistrationOpen(options = {}) {
  return resolveRegistrationPolicy(options).registrationOpen;
}

/** Client key for in-memory rate limits (best-effort on serverless). */
export function clientAddress(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  if (typeof req.headers['x-real-ip'] === 'string' && req.headers['x-real-ip'].trim()) {
    return req.headers['x-real-ip'].trim();
  }
  return req.headers['cf-connecting-ip'] || req.socket?.remoteAddress || 'unknown';
}

export function accessPolicy(httpsOrigin) {
  const publicDemo = isPublicHttpsDemo(httpsOrigin);
  const counts = new Map();
  let reset = 0;
  function allow(key, limit) {
    const now = Date.now();
    if (now >= reset) {
      counts.clear();
      reset = now + 60_000;
    }
    const count = counts.get(key) || 0;
    if (count >= limit) return false;
    counts.set(key, count + 1);
    return true;
  }
  return {
    publicDemo,
    allowLogin(req) {
      const client = clientAddress(req);
      return allow('all-login', 60) && allow('login:' + client, 8);
    },
    allowProvider(userId) {
      return allow('all-paid', 180) && allow('paid:' + userId, 60);
    },
    allowGuest(req) {
      const client = clientAddress(req);
      return allow('all-guest-coach', 90) && allow('guest-coach:' + client, 15);
    },
    allowGuestDiagnose(req) {
      const client = clientAddress(req);
      return allow('all-guest-diagnose', 120) && allow('guest-diagnose:' + client, 30);
    },
  };
}