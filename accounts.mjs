import { practiceLessons } from './public/olympiad.js';
import { randomBytes, scrypt as scryptCallback, createHash, timingSafeEqual } from "node:crypto";
import { chmodSync, mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { promisify } from "node:util";
import { dirname, resolve } from "node:path";

const scrypt = promisify(scryptCallback);
const COOKIE_NAME = "akshara_session";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1_000;
const MAX_BODY_BYTES = 4 * 1_024;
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
    // Reject duplicate session cookies to avoid different layers choosing different values.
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

function initializeDatabase(databasePath) {
  if (typeof databasePath !== "string" || databasePath.length === 0) {
    throw new TypeError("databasePath must be a non-empty path string.");
  }
  if (databasePath !== ":memory:") {
    const absolutePath = resolve(databasePath);
    mkdirSync(dirname(absolutePath), { recursive: true, mode:0o700 });
    databasePath = absolutePath;
  }

  const database = new DatabaseSync(databasePath);
  if (databasePath !== ":memory:") chmodSync(databasePath, 0o600);
  database.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 2500;");
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL
    ) STRICT;

    CREATE TABLE IF NOT EXISTS progress (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      series_applied INTEGER NOT NULL DEFAULT 0 CHECK (series_applied IN (0, 1)),
      switch_applied INTEGER NOT NULL DEFAULT 0 CHECK (switch_applied IN (0, 1))
    ) STRICT;

    CREATE TABLE IF NOT EXISTS lesson_progress (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL,
      PRIMARY KEY (user_id, lesson_id)
    ) STRICT;

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS sessions_expires_at ON sessions(expires_at);
  `);
  return database;
}

export function createAccounts({ databasePath, registrationOpen = true } = {}) {
  const database = initializeDatabase(databasePath);
  const findUserByName = database.prepare("SELECT id, username, salt, password_hash FROM users WHERE username = ?");
  const findUserById = database.prepare("SELECT id, username FROM users WHERE id = ?");
  const findProgress = database.prepare("SELECT series_applied, switch_applied FROM progress WHERE user_id = ?");
  const findLessons = database.prepare("SELECT lesson_id FROM lesson_progress WHERE user_id = ? ORDER BY lesson_id");
  const completeLesson = database.prepare("INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)");
  const userPayload = ({username, id}) =>
    accountPayload(username, findProgress.get(id), findLessons.all(id).map(row => row.lesson_id));
  const findSession = database.prepare(`
    SELECT users.id, users.username
    FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `);
  const insertUser = database.prepare(`
    INSERT INTO users (username, salt, password_hash, created_at) VALUES (?, ?, ?, ?)
  `);
  const insertSession = database.prepare(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
  );
  const deleteSession = database.prepare("DELETE FROM sessions WHERE token_hash = ?");
  const deleteExpiredSessions = database.prepare("DELETE FROM sessions WHERE expires_at <= ?");
  const upsertProgress = database.prepare(`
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

  function currentSession(request, now) {
    const token = readCookie(request);
    if (!token) return { token: null, session: null };
    return { token, session: findSession.get(hashToken(token), now) ?? null };
  }

  function issueSession(request, response, userId, now) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const token = randomBytes(32).toString("base64url");
      try {
        insertSession.run(hashToken(token), userId, now + SESSION_TTL_MS);
        response.setHeader("Set-Cookie", cookieHeader(request, token, SESSION_TTL_MS / 1_000));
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
    }[pathname];
    if (!allowedMethods.includes(method)) {
      setHeaders(response);
      response.writeHead(405, { Allow: allowedMethods.join(", ") });
      response.end();
      return true;
    }

    try {
      const now = Date.now();
      deleteExpiredSessions.run(now);

      if (pathname === "/api/account/register") {
        if (!registrationOpen) {
          request.resume();
          throw new AccountError(403, "Ask your coach for an account.");
        }
        const credentials = validateCredentials(await readJson(request));
        if (findUserByName.get(credentials.username)) {
          throw new AccountError(409, "That username is already registered.");
        }
        const salt = randomBytes(16);
        const passwordHash = await makePasswordHash(credentials.password, salt);
        let inserted;
        try {
          inserted = insertUser.run(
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
        issueSession(request, response, Number(inserted.lastInsertRowid), now);
        sendJson(response, 201, accountPayload(credentials.username, null));
        return true;
      }

      if (pathname === "/api/account/login") {
        const credentials = validateCredentials(await readJson(request));
        const user = findUserByName.get(credentials.username);
        const salt = user ? Buffer.from(user.salt, "hex") : Buffer.alloc(16);
        const expectedHash = user ? user.password_hash : "0".repeat(SCRYPT_KEY_BYTES * 2);
        const actualHash = await makePasswordHash(credentials.password, salt);
        if (!user || !secureEqualHex(actualHash, expectedHash)) {
          throw new AccountError(401, "Invalid username or password.");
        }
        issueSession(request, response, Number(user.id), now);
        sendJson(response, 200, userPayload(user));
        return true;
      }

      const { token, session } = currentSession(request, now);
      if (pathname === "/api/account/logout") {
        if (token) deleteSession.run(hashToken(token));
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
          {...(session ? userPayload(session) : accountPayload(null, null)), registrationOpen},
        );
        return true;
      }

      if (pathname === "/api/account/progress") {
        if (!session) {
          if (request.headers.cookie) response.setHeader("Set-Cookie", cookieHeader(request, "", 0));
          throw new AccountError(401, "Please sign in to save progress.");
        }
        const progress = validateProgress(await readJson(request));
        if (progress.lessonId) completeLesson.run(session.id, progress.lessonId);
        else upsertProgress.run(session.id, Number(progress.seriesApplied), Number(progress.switchApplied));
        sendJson(response, 200, userPayload(session));
        return true;
      }

      return false;
    } catch (error) {
      if (error instanceof AccountError) {
        sendError(response, error.status, error.message);
      } else {
        // Do not include submitted usernames or passwords in server logs or error responses.
        sendError(response, 500, "Account request could not be completed.");
      }
      return true;
    }
  }

  return {
    handle,
    signedInUserId: (request) => currentSession(request, Date.now()).session?.id,
    close: () => database.close(),
  };
}
