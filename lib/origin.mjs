export function parsePort(value, fallback = 4317) {
  if (value === undefined || value === "") return fallback;
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error("PORT must be an integer between 1 and 65535.");
  }
  return port;
}

/**
 * @param {NodeJS.ProcessEnv} [env]
 */
export function createOriginGuard(env = process.env) {
  const HOST = "127.0.0.1";
  const PORT = parsePort(env.PORT);
  const seeds = [
    `http://${HOST}:${PORT}`,
    `http://localhost:${PORT}`,
    env.CIRCUIT_LAB_HTTPS_ORIGIN,
  ];
  if (env.VERCEL_URL) {
    seeds.push(`https://${env.VERCEL_URL}`);
  }
  if (env.VERCEL_BRANCH_URL) {
    seeds.push(`https://${env.VERCEL_BRANCH_URL}`);
  }
  const ALLOWED_ORIGINS = new Set(
    seeds.filter(Boolean).map((origin) => new URL(origin).origin),
  );
  const ALLOWED_HOSTS = new Set([...ALLOWED_ORIGINS].map((origin) => new URL(origin).host));

  function isAllowedHost(req) {
    const host = req.headers.host;
    return typeof host === "string" && ALLOWED_HOSTS.has(host);
  }

  /**
   * @param {import('node:http').IncomingMessage} req
   * @param {{ publicDemo: boolean }} policy
   */
  function isAllowedLocalOrigin(req, policy) {
    const originHeader = req.headers.origin;
    if (!originHeader) return !policy.publicDemo;
    try {
      const origin = new URL(originHeader);
      const requestOrigin = new URL(`${origin.protocol}//${req.headers.host}`).origin;
      return ALLOWED_ORIGINS.has(origin.origin) && origin.origin === requestOrigin;
    } catch {
      return false;
    }
  }

  return { ALLOWED_ORIGINS, ALLOWED_HOSTS, isAllowedHost, isAllowedLocalOrigin };
}