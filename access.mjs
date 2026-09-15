// Server configuration decides whether this instance accepts registrations.
// Request headers cannot switch a public instance to private mode.
export function accessPolicy(httpsOrigin) {
  const proxy = httpsOrigin ? new URL(httpsOrigin) : null;
  if (proxy && proxy.protocol !== 'https:') throw new Error('Expected an HTTPS proxy origin');
  const publicDemo = Boolean(proxy && !proxy.hostname.endsWith('.ts.net'));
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
  };
}
