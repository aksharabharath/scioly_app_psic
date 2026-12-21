// Server configuration decides whether this instance accepts registrations.
// Request headers cannot switch a public instance to private mode.

/** True when CIRCUIT_LAB_HTTPS_ORIGIN points at a public HTTPS proxy (not Tailscale Serve). */
export function isPublicHttpsDemo(httpsOrigin) {
  if (!httpsOrigin) return false;
  const proxy = new URL(httpsOrigin);
  if (proxy.protocol !== 'https:') throw new Error('Expected an HTTPS proxy origin');
  return !proxy.hostname.endsWith('.ts.net');
}

/**
 * Local development: registration open by default.
 * Public HTTPS demo: registration closed by default.
 * CIRCUIT_LAB_REGISTRATION=open|closed overrides defaults in all environments.
 */
export function resolveRegistrationOpen({httpsOrigin, registrationEnv, accountsEnabled} = {}) {
  const env = (registrationEnv ?? process.env.CIRCUIT_LAB_REGISTRATION ?? '').trim().toLowerCase();
  if (env === 'closed') return false;
  if (env === 'open') return true;
  if (accountsEnabled && isPublicHttpsDemo(httpsOrigin)) return true;
  return !isPublicHttpsDemo(httpsOrigin);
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
