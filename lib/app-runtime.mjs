import { createAccounts } from "../accounts.mjs";
import { accessPolicy, resolveRegistrationPolicy } from "../access.mjs";
import { createGuestRuntime, slowDown } from "./guest-handlers.mjs";
import { accountsStorageConfigured } from "./db.mjs";
import { createOriginGuard } from "./origin.mjs";
import { sendError } from "./http.mjs";

/** @typedef {Awaited<ReturnType<typeof createAppRuntime>>} AppRuntime */

let cachedRuntime;
let cachedEnvKey;

function envCacheKey(env) {
  return [
    env.TURSO_DATABASE_URL,
    env.CIRCUIT_LAB_DB,
    env.CIRCUIT_LAB_HTTPS_ORIGIN,
    env.CIRCUIT_LAB_REGISTRATION,
    env.CIRCUIT_LAB_REGISTRATION_ALLOWLIST,
    env.PIP_EXTERNAL_AI,
    env.PIP_HOSTED_VOICE,
    env.PIP_BROWSER_SPEECH,
    env.VERCEL,
  ].join("|");
}

export async function createAppRuntime(env = process.env) {
  const accountsEnabled = accountsStorageConfigured(env);
  const registrationPolicy = resolveRegistrationPolicy({
    httpsOrigin: env.CIRCUIT_LAB_HTTPS_ORIGIN,
    registrationEnv: env.CIRCUIT_LAB_REGISTRATION,
    allowlistEnv: env.CIRCUIT_LAB_REGISTRATION_ALLOWLIST,
  });
  const guestRuntime = createGuestRuntime(env);
  const origin = guestRuntime.origin;
  const policy = guestRuntime.policy;
  let accounts = null;
  if (accountsEnabled) {
    accounts = await createAccounts({
      registrationMode: registrationPolicy.mode,
      registrationOpen: registrationPolicy.registrationOpen,
      registrationAllowlist: registrationPolicy.allowlist,
      env,
    });
  }
  return {
    env,
    accountsEnabled,
    registrationOpen: registrationPolicy.registrationOpen,
    registrationMode: registrationPolicy.mode,
    accounts,
    guestRuntime,
    origin,
    policy,
    async close() {
      await accounts?.close();
    },
  };
}

export async function getAppRuntime(env = process.env) {
  const key = envCacheKey(env);
  if (!cachedRuntime || cachedEnvKey !== key) {
    await cachedRuntime?.close?.();
    cachedRuntime = await createAppRuntime(env);
    cachedEnvKey = key;
  }
  return cachedRuntime;
}

export function isAllowedLocalOriginForAccount(req, runtime) {
  return runtime.origin.isAllowedLocalOrigin(req, runtime.policy);
}

export async function handleAccountPath(req, res, pathname, runtime) {
  runtime ??= await getAppRuntime();
  if (!runtime.accountsEnabled) {
    req.resume?.();
    sendError(
      res,
      503,
      "Account storage is not configured. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN on the server.",
    );
    return true;
  }
  return runtime.accounts.handle(req, res, { pathname });
}

export { slowDown };