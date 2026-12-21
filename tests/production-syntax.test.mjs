import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { readdir } from "node:fs/promises";
import { basename, join, dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** @returns {string[]} Non-comment ignore patterns from `.vercelignore`. */
function parseVercelIgnorePatterns(text) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
}

/**
 * Minimal gitignore-style match for patterns used in this repo's `.vercelignore`.
 * @param {string} repoRelativePath
 * @param {string} pattern
 */
function vercelIgnorePatternMatches(repoRelativePath, pattern) {
  const normalized = repoRelativePath.replace(/\\/g, "/");
  if (pattern.includes("*")) {
    const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
    const re = new RegExp(`(^|/)${escaped}$`);
    return re.test(normalized) || normalized === pattern.replace(/\*/g, "");
  }
  if (pattern.endsWith("/")) {
    return normalized === pattern.slice(0, -1) || normalized.startsWith(`${pattern}`);
  }
  return (
    normalized === pattern ||
    normalized.endsWith(`/${pattern}`) ||
    basename(normalized) === pattern
  );
}

function isExcludedByVercelIgnore(repoRelativePath, patterns) {
  return patterns.some((pattern) => vercelIgnorePatternMatches(repoRelativePath, pattern));
}

const IMPORT_RE =
  /\bfrom\s+["']([^"']+)["']|\bimport\s*\(\s*["']([^"']+)["']\s*\)/g;

async function collectStaticImportGraph(entryDirs) {
  /** @type {Set<string>} */
  const seen = new Set();
  /** @type {string[]} */
  const queue = [];

  for (const dir of entryDirs) {
    const abs = join(root, dir);
    const files = await collectMjs(abs);
    for (const file of files) queue.push(file);
  }

  while (queue.length) {
    const absPath = queue.pop();
    if (seen.has(absPath)) continue;
    seen.add(absPath);
    let source;
    try {
      source = await readFile(absPath, "utf8");
    } catch {
      continue;
    }
    const baseDir = dirname(absPath);
    let match;
    IMPORT_RE.lastIndex = 0;
    while ((match = IMPORT_RE.exec(source))) {
      const specifier = match[1] ?? match[2];
      if (!specifier.startsWith(".") && !specifier.startsWith("/")) continue;
      const resolved = resolve(baseDir, specifier);
      let candidate = resolved;
      if (!candidate.endsWith(".mjs") && !candidate.endsWith(".js")) {
        const tries = [`${candidate}.mjs`, `${candidate}.js`, join(candidate, "index.mjs")];
        candidate = tries.find((p) => seen.has(p)) ?? tries[0];
        for (const tryPath of tries) {
          try {
            await readFile(tryPath);
            candidate = tryPath;
            break;
          } catch {
            /* try next */
          }
        }
      }
      if (candidate.startsWith(root) && !seen.has(candidate)) {
        queue.push(candidate);
      }
    }
  }
  return [...seen].map((abs) => relative(root, abs).replace(/\\/g, "/"));
}

async function collectMjs(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await collectMjs(full)));
    else if (entry.name.endsWith(".mjs")) files.push(full);
  }
  return files;
}

/** @returns {Promise<string[]>} */
async function listVercelApiEntrypoints() {
  const files = await collectMjs(join(root, "api"));
  return files
    .map((abs) => relative(root, abs).replace(/\\/g, "/"))
    .filter((rel) => {
      const name = basename(rel);
      return !name.startsWith("_") && !name.startsWith(".");
    })
    .sort();
}

test("production lib and api account modules import without syntax errors", async () => {
  const modules = [
    "./lib/app-runtime.mjs",
    "./lib/account-route.mjs",
    "./lib/authenticated-api.mjs",
    "./api/account/index.mjs",
    "./api/account/register.mjs",
    "./api/account/login.mjs",
    "./api/account/logout.mjs",
    "./api/account/progress.mjs",
    "./api/account/delete.mjs",
    "./api/voice.mjs",
  ];
  for (const rel of modules) {
    const mod = await import(pathToFileURL(join(root, rel)).href);
    assert.ok(mod, `expected import of ${rel}`);
  }
});

test(".vercelignore keeps shared backend modules and excludes local-only artifacts", async () => {
  const text = await readFile(join(root, ".vercelignore"), "utf8");
  const patterns = parseVercelIgnorePatterns(text);
  const hasPattern = (name) => patterns.includes(name);

  assert.equal(hasPattern("accounts.mjs"), false, "accounts.mjs must be deployed");
  assert.equal(hasPattern("transcribe.mjs"), false, "transcribe.mjs must be deployed");
  assert.equal(hasPattern("server.mjs"), true, "server.mjs stays local-only");
  assert.equal(hasPattern(".data/"), true);
  assert.equal(hasPattern("*.sqlite"), true);
  assert.equal(hasPattern("*.sqlite-shm"), true);
  assert.equal(hasPattern("*.sqlite-wal"), true);
  assert.equal(hasPattern("tests/"), true, "tests/ stays local-only on Vercel static deploy");
});

test("api/ and lib/ static import closure is not excluded by .vercelignore", async () => {
  const text = await readFile(join(root, ".vercelignore"), "utf8");
  const patterns = parseVercelIgnorePatterns(text);
  const imported = await collectStaticImportGraph(["api", "lib"]);
  const excluded = imported.filter((rel) => isExcludedByVercelIgnore(rel, patterns));
  assert.deepEqual(
    excluded,
    [],
    `these runtime files would be omitted from Vercel: ${excluded.join(", ")}`,
  );
});

test("every api/*.mjs and lib/*.mjs passes node --check", async () => {
  const { execFile } = await import("node:child_process");
  const { promisify } = await import("node:util");
  const execFileAsync = promisify(execFile);

  const dirs = ["api", "lib"].map((d) => join(root, d));
  const files = (await Promise.all(dirs.map(collectMjs))).flat();
  assert.ok(files.length > 0, "expected api/ and lib/ .mjs files");

  for (const file of files) {
    await execFileAsync(process.execPath, ["--check", file]);
  }
});

test("voice API entrypoints: rewrites, count, and dispatch", async () => {
  assert.equal(existsSync(join(root, "api/speech.mjs")), false);
  assert.equal(existsSync(join(root, "api/transcribe.mjs")), false);
  assert.equal(existsSync(join(root, "api/voice.mjs")), true);

  const config = JSON.parse(await readFile(join(root, "vercel.json"), "utf8"));
  const rewrites = config.rewrites ?? [];
  const speechRewrite = rewrites.find((rule) => rule.source === "/api/speech");
  const transcribeRewrite = rewrites.find((rule) => rule.source === "/api/transcribe");
  assert.equal(speechRewrite?.destination, "/api/voice?__pip_route=speech");
  assert.equal(transcribeRewrite?.destination, "/api/voice?__pip_route=transcribe");
  assert.ok(
    !rewrites.some((rule) => rule.source === "/api/voice"),
    "do not rewrite /api/voice recursively",
  );

  const entrypoints = await listVercelApiEntrypoints();
  assert.equal(entrypoints.length, 12, entrypoints.join(", "));
  assert.ok(entrypoints.length <= 12);
  assert.ok(entrypoints.includes("api/voice.mjs"));
  assert.ok(!entrypoints.includes("api/speech.mjs"));
  assert.ok(!entrypoints.includes("api/transcribe.mjs"));

  const publicPaths = ["/api/speech", "/api/transcribe"];
  assert.ok(
    publicPaths.every(
      (path) =>
        rewrites.some((rule) => rule.source === path) &&
        rewrites.some((rule) => String(rule.destination).startsWith("/api/voice?__pip_route=")),
    ),
    "public speech and transcribe URLs remain mapped through rewrites",
  );

  const speechHandlers = await readFile(join(root, "lib/speech-handlers.mjs"), "utf8");
  assert.match(speechHandlers, /model=aura-2-helena-en/);
  assert.doesNotMatch(speechHandlers, /aura-asteria-en/);

  const voiceSource = await readFile(join(root, "api/voice.mjs"), "utf8");
  assert.match(voiceSource, /await handleApiSpeech\(req, res\)/);
  assert.match(voiceSource, /await handleApiTranscribe\(req, res\)/);
  assert.doesNotMatch(voiceSource, /readJson\s*\(/);
  assert.doesNotMatch(voiceSource, /req\.on\s*\(/);

  const { default: voiceHandler } = await import(
    pathToFileURL(join(root, "api/voice.mjs")).href
  );

  const resMissing = {
    statusCode: 0,
    body: "",
    setHeader() {},
    end(body) {
      this.body = body;
    },
  };
  await voiceHandler({ query: {}, url: "/api/voice", headers: {} }, resMissing);
  assert.equal(resMissing.statusCode, 404);

  const resBad = { statusCode: 0, body: "", setHeader() {}, end(b) { this.body = b; } };
  await voiceHandler({ query: { __pip_route: "other" }, url: "/api/voice", headers: {} }, resBad);
  assert.equal(resBad.statusCode, 404);
});