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
export function resolveRegistrationOpen({httpsOrigin, registrationEnv} = {}) {
  const env = (registrationEnv ?? process.env.CIRCUIT_LAB_REGISTRATION ?? '').trim().toLowerCase();
  if (env === 'closed') return false;
  if (env === 'open') return true;
  return !isPublicHttpsDemo(httpsOrigin);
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
      // Only cloudflared forwards traffic to the loopback demo instance.
      // The shared cap bounds work even without a reliable client address.
      const client = req.headers['cf-connecting-ip'] || req.socket.remoteAddress;
      return allow('all-login', 60) && allow('login:' + client, 8);
    },
    allowProvider(userId) {
      return allow('all-paid', 180) && allow('paid:' + userId, 60);
    },
    allowGuest(req) {
      const client = req.headers['cf-connecting-ip'] || req.socket.remoteAddress;
      return allow('all-guest-coach', 90) && allow('guest-coach:' + client, 15);
    },
  };
}
