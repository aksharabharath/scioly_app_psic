import { practiceLessons } from './public/olympiad.js';
import { randomBytes, scrypt as scryptCallback, createHash, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { openAccountDatabase } from "./lib/db.mjs";

const scrypt = promisify(scryptCallback);
const COOKIE_NAME = "akshara_session";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1_000;
const MAX_BODY_BYTES = 4 * 1024;
const SCRYPT_N = 16_384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEY_BYTES = 64;
const SCRYPT_MAXMEM = 64 * 1024 * 1024;
const USERNAME_PATTERN = /^[A-Za-z0-9_-]{3,32}$/;
const SESSION_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const ACCOUNT_ROUTES = new Set([
  "/api/account",
  "/api/account/register",
  "/api/account/login",
  "/api/account/logout",
  "/api/account/progress",
  "/api/account/delete",
]);

class AccountError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function setHeaders(response) {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Referrer-Policy", "no-referrer");
  response.setHeader("Cache-Control", "no-store");
}

function sendJson(response, status, body) {
  setHeaders(response);
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}

function sendError(response, status, message) {
  sendJson(response, status, { error: message });
}

function cookieHeader(request, token, maxAgeSeconds) {
  const attributes = [
    `${COOKIE_NAME}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (request.socket?.encrypted || request.headers["x-forwarded-proto"] === "https") attributes.push("Secure");
  return attributes.join("; ");
}

function readCookie(request) {
  const header = request.headers.cookie;
  if (typeof header !== "string") return null;

  let found = null;
  for (const item of header.split(";")) {
    const separator = item.indexOf("=");
    if (separator < 0 || item.slice(0, separator).trim() !== COOKIE_NAME) continue;
    if (found !== null) return null;
    const value = item.slice(separator + 1).trim();
    if (!SESSION_TOKEN_PATTERN.test(value)) return null;
    found = value;
  }
  return found;
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

async function readJson(request) {
  const contentType = request.headers["content-type"] ?? "";
  if (!/^application\/(?:[a-z0-9.+-]+\+)?json(?:\s*;|\s*$)/i.test(contentType)) {
    throw new AccountError(415, "Content-Type must be application/json.");
  }

  const chunks = [];
  let byteLength = 0;
  let tooLarge = false;
  for await (const chunk of request) {
    byteLength += chunk.length;
    if (byteLength > MAX_BODY_BYTES) {
      tooLarge = true;
      continue;
    }
    chunks.push(chunk);
  }

  if (tooLarge) throw new AccountError(413, "Request body is too large.");
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new AccountError(400, "Request body must be valid JSON.");
  }
}

function assertObject(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AccountError(400, "Request body must be a JSON object.");
  }
}

function validateCredentials(body) {
  assertObject(body);
  if (typeof body.username !== "string" || !USERNAME_PATTERN.test(body.username)) {
    throw new AccountError(400, "username must contain 3–32 letters, numbers, underscores, or hyphens.");
  }
  if (typeof body.password !== "string") {
    throw new AccountError(400, "password must be a string of 8–128 characters.");
  }
  const passwordLength = Array.from(body.password).length;
  if (passwordLength < 8 || passwordLength > 128) {
    throw new AccountError(400, "password must be a string of 8–128 characters.");
  }
  return { username: body.username.toLowerCase(), password: body.password };
}

function validateProgress(body) {
  assertObject(body);
  if (Object.hasOwn(body, "lessonId")) {
    if (!practiceLessons.has(body.lessonId)) throw new AccountError(400, "Unknown lesson.");
    return { lessonId: body.lessonId };
  }
  if (typeof body.seriesApplied !== "boolean" || typeof body.switchApplied !== "boolean") {
    throw new AccountError(400, "seriesApplied and switchApplied must be booleans.");
  }
  return { seriesApplied: body.seriesApplied, switchApplied: body.switchApplied };
}

function secureEqualHex(left, right) {
  if (typeof left !== "string" || typeof right !== "string" || left.length !== right.length) return false;
  const leftBytes = Buffer.from(left, "hex");
  const rightBytes = Buffer.from(right, "hex");
  if (leftBytes.length !== rightBytes.length || leftBytes.length === 0) return false;
  return timingSafeEqual(leftBytes, rightBytes);
}

function accountPayload(username, progressRow, completedLessons = []) {
  return {
    username: username ?? null,
    progress: username
      ? {
          seriesApplied: Boolean(progressRow?.series_applied),
          switchApplied: Boolean(progressRow?.switch_applied),
          completedLessons,
        }
      : null,
  };
}

export async function createAccounts({
  databasePath,
  registrationOpen = true,
  registrationMode = registrationOpen ? "open" : "closed",
  registrationAllowlist = null,
  env = process.env,
  sessionTtlMs = SESSION_TTL_MS,
} = {}) {
  const effectiveMode =
    registrationOpen && registrationMode === "allowlist" ? "allowlist" : registrationOpen ? "open" : "closed";
  const allowlist =
    effectiveMode === "allowlist" && registrationAllowlist instanceof Set ? registrationAllowlist : null;
  if (effectiveMode === "allowlist" && (!allowlist || allowlist.size === 0)) {
    throw new Error("allowlist registration requires a non-empty registrationAllowlist Set.");
  }
  const db = databasePath === ":memory:" && !env.TURSO_DATABASE_URL
    ? await openAccountDatabase({ ...env, CIRCUIT_LAB_DB: ":memory:" })
    : await openAccountDatabase(env);

  const findUserByName = db.prepare("SELECT id, username, salt, password_hash FROM users WHERE username = ?");
  const findUserById = db.prepare("SELECT id, username FROM users WHERE id = ?");
  const findProgress = db.prepare("SELECT series_applied, switch_applied FROM progress WHERE user_id = ?");
  const findLessons = db.prepare("SELECT lesson_id FROM lesson_progress WHERE user_id = ? ORDER BY lesson_id");
  const completeLesson = db.prepare("INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)");
  const userPayload = async ({ username, id }) =>
    accountPayload(
      username,
      await findProgress.get(id),
      (await findLessons.all(id)).map((row) => row.lesson_id),
    );
  const findSession = db.prepare(`
    SELECT users.id, users.username
    FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `);
  const insertUser = db.prepare(`
    INSERT INTO users (username, salt, password_hash, created_at) VALUES (?, ?, ?, ?)
  `);
  const insertSession = db.prepare(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
  );
  const deleteSession = db.prepare("DELETE FROM sessions WHERE token_hash = ?");
  const deleteUserSessions = db.prepare("DELETE FROM sessions WHERE user_id = ?");
  const deleteExpiredSessions = db.prepare("DELETE FROM sessions WHERE expires_at <= ?");
  const deleteUserProgress = db.prepare("DELETE FROM progress WHERE user_id = ?");
  const deleteUserLessons = db.prepare("DELETE FROM lesson_progress WHERE user_id = ?");
  const deleteUser = db.prepare("DELETE FROM users WHERE id = ?");
  const upsertProgress = db.prepare(`
    INSERT INTO progress (user_id, series_applied, switch_applied) VALUES (?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      series_applied = MAX(progress.series_applied, excluded.series_applied),
      switch_applied = MAX(progress.switch_applied, excluded.switch_applied)
  `);

  async function makePasswordHash(password, salt) {
    const key = await scrypt(password, salt, SCRYPT_KEY_BYTES, {
      N: SCRYPT_N,
      r: SCRYPT_R,
      p: SCRYPT_P,
      maxmem: SCRYPT_MAXMEM,
    });
    return Buffer.from(key).toString("hex");
  }

  async function currentSession(request, now) {
    const token = readCookie(request);
    if (!token) return { token: null, session: null };
    return { token, session: (await findSession.get(hashToken(token), now)) ?? null };
  }

  async function issueSession(request, response, userId, now) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const token = randomBytes(32).toString("base64url");
      try {
        await insertSession.run(hashToken(token), userId, now + sessionTtlMs);
        response.setHeader("Set-Cookie", cookieHeader(request, token, Math.max(0, Math.floor(sessionTtlMs / 1_000))));
        return;
      } catch (error) {
        if (attempt === 1 || !String(error?.message).includes("UNIQUE constraint failed")) throw error;
      }
    }
    throw new Error("Could not create a unique session token.");
  }

  async function handle(request, response, url) {
    const pathname = typeof url === "string" ? new URL(url, "http://localhost").pathname : url?.pathname;
    if (!ACCOUNT_ROUTES.has(pathname)) return false;

    const method = request.method ?? "GET";
    const allowedMethods = {
      "/api/account": ["GET"],
      "/api/account/register": ["POST"],
      "/api/account/login": ["POST"],
      "/api/account/logout": ["POST"],
      "/api/account/progress": ["PUT"],
      "/api/account/delete": ["POST"],
    }[pathname];
    if (!allowedMethods.includes(method)) {
      setHeaders(response);
      response.writeHead(405, { Allow: allowedMethods.join(", ") });
      response.end();
      return true;
    }

    try {
      const now = Date.now();
      await deleteExpiredSessions.run(now);

      if (pathname === "/api/account/register") {
        if (!registrationOpen || effectiveMode === "closed") {
          request.resume?.();
          throw new AccountError(
            403,
            "New accounts are not open on this site. Ask a parent, guardian, or coach for help signing in.",
          );
        }
        const credentials = validateCredentials(await readJson(request));
        if (effectiveMode === "allowlist" && !allowlist.has(credentials.username)) {
          throw new AccountError(
            403,
            "That username is not authorized for pilot registration. Use the coach-assigned username.",
          );
        }
        if (await findUserByName.get(credentials.username)) {
          throw new AccountError(409, "That username is already registered.");
        }
        const salt = randomBytes(16);
        const passwordHash = await makePasswordHash(credentials.password, salt);
        let inserted;
        try {
          inserted = await insertUser.run(
            credentials.username,
            salt.toString("hex"),
            passwordHash,
            now,
          );
        } catch (error) {
          if (String(error?.message).includes("UNIQUE constraint failed: users.username")) {
            throw new AccountError(409, "That username is already registered.");
          }
          throw error;
        }
        await issueSession(request, response, Number(inserted.lastInsertRowid), now);
        sendJson(response, 201, accountPayload(credentials.username, null));
        return true;
      }

      if (pathname === "/api/account/login") {
        const credentials = validateCredentials(await readJson(request));
        const user = await findUserByName.get(credentials.username);
        const salt = user ? Buffer.from(user.salt, "hex") : Buffer.alloc(16);
        const expectedHash = user ? user.password_hash : "0".repeat(SCRYPT_KEY_BYTES * 2);
        const actualHash = await makePasswordHash(credentials.password, salt);
        if (!user || !secureEqualHex(actualHash, expectedHash)) {
          throw new AccountError(401, "Invalid username or password.");
        }
        await issueSession(request, response, Number(user.id), now);
        sendJson(response, 200, await userPayload(user));
        return true;
      }

      const { token, session } = await currentSession(request, now);
      if (pathname === "/api/account/logout") {
        if (token) await deleteSession.run(hashToken(token));
        response.setHeader("Set-Cookie", cookieHeader(request, "", 0));
        sendJson(response, 200, accountPayload(null, null));
        return true;
      }

      if (pathname === "/api/account/delete") {
        if (!session) {
          if (request.headers.cookie) response.setHeader("Set-Cookie", cookieHeader(request, "", 0));
          throw new AccountError(401, "Please sign in to delete your account.");
        }
        await db.transaction(async () => {
          await deleteUserSessions.run(session.id);
          await deleteUserLessons.run(session.id);
          await deleteUserProgress.run(session.id);
          await deleteUser.run(session.id);
        });
        response.setHeader("Set-Cookie", cookieHeader(request, "", 0));
        sendJson(response, 200, accountPayload(null, null));
        return true;
      }

      if (pathname === "/api/account") {
        if (!session && request.headers.cookie) {
          response.setHeader("Set-Cookie", cookieHeader(request, "", 0));
        }
        sendJson(
          response,
          200,
          {
            ...(session ? await userPayload(session) : accountPayload(null, null)),
            registrationOpen,
            registrationMode: effectiveMode,
          },
        );
        return true;
      }

      if (pathname === "/api/account/progress") {
        if (!session) {
          if (request.headers.cookie) response.setHeader("Set-Cookie", cookieHeader(request, "", 0));
          throw new AccountError(401, "Please sign in to save progress.");
        }
        const progress = validateProgress(await readJson(request));
        if (progress.lessonId) await completeLesson.run(session.id, progress.lessonId);
        else await upsertProgress.run(session.id, Number(progress.seriesApplied), Number(progress.switchApplied));
        sendJson(response, 200, await userPayload(session));
        return true;
      }

      return false;
    } catch (error) {
      if (error instanceof AccountError) {
        sendError(response, error.status, error.message);
      } else {
        sendError(response, 500, "Account request could not be completed.");
      }
      return true;
    }
  }

  return {
    handle,
    signedInUserId: async (request) => (await currentSession(request, Date.now())).session?.id,
    close: () => db.close(),
  };
}