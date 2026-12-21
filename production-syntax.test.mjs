import test from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { readdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));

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
  ];
  for (const rel of modules) {
    const mod = await import(pathToFileURL(join(root, rel)).href);
    assert.ok(mod, `expected import of ${rel}`);
  }
});

test("every api/*.mjs and lib/*.mjs passes node --check", async () => {
  const { execFile } = await import("node:child_process");
  const { promisify } = await import("node:util");
  const execFileAsync = promisify(execFile);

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

  const dirs = ["api", "lib"].map((d) => join(root, d));
  const files = (await Promise.all(dirs.map(collectMjs))).flat();
  assert.ok(files.length > 0, "expected api/ and lib/ .mjs files");

  for (const file of files) {
    await execFileAsync(process.execPath, ["--check", file]);
  }
});