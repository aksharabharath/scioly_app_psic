import { getAppRuntime, handleAccountPath, isAllowedLocalOriginForAccount, slowDown } from "./app-runtime.mjs";
import { sendError } from "./http.mjs";

export async function dispatchAccountRoute(req, res, pathname) {
  const runtime = await getAppRuntime();
  if (!runtime.origin.isAllowedHost(req)) {
    req.resume?.();
    sendError(res, 403, "Unrecognized app address.");
    return;
  }
  if (req.method !== "GET" && !isAllowedLocalOriginForAccount(req, runtime)) {
    req.resume?.();
    sendError(res, 403, "Use this site to manage your account.");
    return;
  }
  if (
    ["/api/account/login", "/api/account/register"].includes(pathname) &&
    req.method === "POST" &&
    !runtime.policy.allowLogin(req)
  ) {
    return slowDown(req, res);
  }
  await handleAccountPath(req, res, pathname, runtime);
}