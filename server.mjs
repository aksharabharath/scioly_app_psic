import { createServer } from "node:http";
import { readFile, realpath, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
  getAppRuntime,
  handleAccountPath,
  isAllowedLocalOriginForAccount,
  slowDown,
} from "./lib/app-runtime.mjs";
import {
  handleApiCoach,
  handleApiConfig,
  handleApiDiagnose,
  handleApiSpeech,
  handleApiTranscribe,
} from "./lib/authenticated-api.mjs";
import { handleGuestConfig, handleGuestDiagnose } from "./lib/guest-handlers.mjs";
import { sendError, setCommonHeaders } from "./lib/http.mjs";
import { parsePort } from "./lib/origin.mjs";

const ROOT_DIR = resolve(fileURLToPath(new URL(".", import.meta.url)));
const PUBLIC_DIR = resolve(ROOT_DIR, "public");
const HOST = "127.0.0.1";
const PORT = parsePort(process.env.PORT);

const MIME_TYPES = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".jpeg", "image/jpeg"],
  [".jpg", "image/jpeg"],
  [".js", "text/javascript; charset=utf-8"],
  [".mjs", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".webp", "image/webp"],
  [".woff", "font/woff"],
  [".woff2", "font/woff2"],
]);

async function serveStatic(req, res, pathname) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    setCommonHeaders(res);
    res.writeHead(405, { Allow: "GET, HEAD" });
    res.end();
    return;
  }

  let requestedPath;
  try {
    requestedPath = decodeURIComponent(pathname);
  } catch {
    sendError(res, 400, "Invalid path.");
    return;
  }
  if (requestedPath.includes("\0")) {
    sendError(res, 400, "Invalid path.");
    return;
  }

  const relativePath = requestedPath === "/" ? "index.html" : requestedPath.replace(/^\/+/, "");
  const candidate = resolve(PUBLIC_DIR, relativePath);
  if (candidate !== PUBLIC_DIR && !candidate.startsWith(`${PUBLIC_DIR}${sep}`)) {
    sendError(res, 404, "Not found.");
    return;
  }

  try {
    const publicRoot = await realpath(PUBLIC_DIR);
    let resolvedPath = await realpath(candidate);
    let info = await stat(resolvedPath);
    if (info.isDirectory()) {
      resolvedPath = await realpath(resolve(resolvedPath, "index.html"));
      info = await stat(resolvedPath);
    }
    if (
      !info.isFile() ||
      (resolvedPath !== publicRoot && !resolvedPath.startsWith(`${publicRoot}${sep}`))
    ) {
      sendError(res, 404, "Not found.");
      return;
    }

    const content = await readFile(resolvedPath);
    setCommonHeaders(res);
    res.setHeader("Content-Type", MIME_TYPES.get(extname(resolvedPath).toLowerCase()) ?? "application/octet-stream");
    res.setHeader("Content-Length", content.byteLength);
    res.writeHead(200);
    res.end(req.method === "HEAD" ? undefined : content);
  } catch (error) {
    if (error?.code === "ENOENT" || error?.code === "ENOTDIR") {
      sendError(res, 404, "Not found.");
      return;
    }
    throw error;
  }
}

const server = createServer(async (req, res) => {
  res.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
  res.setHeader("Permissions-Policy", "microphone=(self), camera=(), geolocation=()");
  res.setHeader("X-Frame-Options", "DENY");

  const runtime = await getAppRuntime(process.env);
  if (!runtime.origin.isAllowedHost(req)) {
    req.resume();
    sendError(res, 403, "Unrecognized app address.");
    return;
  }

  let requestUrl;
  try {
    requestUrl = new URL(req.url ?? "/", `http://${HOST}`);
  } catch {
    sendError(res, 400, "Invalid request target.");
    return;
  }

  const pathname = requestUrl.pathname;

  try {
    if (pathname.startsWith("/api/account") && req.method !== "GET" && !isAllowedLocalOriginForAccount(req, runtime)) {
      req.resume();
      sendError(res, 403, "Use this site to manage your account.");
      return;
    }
    if (["/api/account/login", "/api/account/register"].includes(pathname) && req.method === "POST" && !runtime.policy.allowLogin(req)) {
      return slowDown(req, res);
    }
    if (pathname.startsWith("/api/account") && (await handleAccountPath(req, res, pathname, runtime))) return;
  } catch {
    sendError(res, 500, "Account request could not be completed.");
    return;
  }

  if (pathname === "/api/guest/config" && req.method === "GET") {
    await handleGuestConfig(req, res, runtime.guestRuntime);
    return;
  }
  if (pathname === "/api/guest/diagnose" && req.method === "POST") {
    await handleGuestDiagnose(req, res, runtime.guestRuntime);
    return;
  }

  if (pathname === "/api/config" && req.method === "GET") {
    await handleApiConfig(req, res);
    return;
  }
  if (pathname === "/api/diagnose" && req.method === "POST") {
    await handleApiDiagnose(req, res);
    return;
  }
  if (pathname === "/api/coach" && req.method === "POST") {
    await handleApiCoach(req, res);
    return;
  }
  if (pathname === "/api/speech" && req.method === "POST") {
    await handleApiSpeech(req, res);
    return;
  }
  if (pathname === "/api/transcribe") {
    await handleApiTranscribe(req, res);
    return;
  }

  if (pathname.startsWith("/api/")) {
    setCommonHeaders(res);
    res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Not found." }));
    return;
  }

  try {
    await serveStatic(req, res, pathname);
  } catch {
    if (!res.headersSent) sendError(res, 500, "Unable to serve this file.");
    else res.destroy();
  }
});

server.requestTimeout = 15_000;
server.headersTimeout = 10_000;
server.keepAliveTimeout = 5_000;

server.on("error", (error) => {
  console.error(`Server error: ${error.message}`);
  process.exitCode = 1;
});
server.on("close", async () => {
  const runtime = await getAppRuntime(process.env).catch(() => null);
  await runtime?.close?.();
});

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  server.listen(PORT, HOST, () => {
    console.log(`Circuit Lab demo listening on http://${HOST}:${PORT}`);
  });
}