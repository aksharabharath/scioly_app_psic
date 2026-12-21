import test from "node:test";
import assert from "node:assert/strict";
import {
  __testOnly_setTursoClientFactory,
  openAccountDatabase,
} from "../lib/db.mjs";
import { ACCOUNT_PRAGMAS_SQL, ACCOUNT_SCHEMA_SQL } from "../lib/schema.mjs";

const tursoEnv = {
  TURSO_DATABASE_URL: "libsql://example.turso.io",
  TURSO_AUTH_TOKEN: "test-token",
  VERCEL: "1",
};

test("Turso initialization runs schema only, not PRAGMA scripts", async () => {
  /** @type {string[]} */
  const executeMultipleCalls = [];
  const restore = __testOnly_setTursoClientFactory(() => ({
    executeMultiple: async (sql) => {
      executeMultipleCalls.push(sql);
    },
    execute: async () => ({
      rows: [],
      rowsAffected: 0,
      lastInsertRowid: 0,
    }),
    close() {},
  }));

  try {
    const db = await openAccountDatabase(tursoEnv);
    assert.equal(db.mode, "turso");
    assert.equal(executeMultipleCalls.length, 1);
    assert.equal(executeMultipleCalls[0], ACCOUNT_SCHEMA_SQL);
    assert.ok(!executeMultipleCalls.some((sql) => sql.includes("PRAGMA")));
    await db.close();
  } finally {
    restore();
  }
});

test("Turso schema initialization is safe to repeat", async () => {
  let initCount = 0;
  const restore = __testOnly_setTursoClientFactory(() => ({
    executeMultiple: async (sql) => {
      initCount += 1;
      assert.equal(sql, ACCOUNT_SCHEMA_SQL);
    },
    execute: async () => ({
      rows: [{ name: "users" }],
      rowsAffected: 0,
      lastInsertRowid: 0,
    }),
    close() {},
  }));

  try {
    const first = await openAccountDatabase(tursoEnv);
    await first.close();
    const second = await openAccountDatabase(tursoEnv);
    await second.close();
    assert.equal(initCount, 2);
  } finally {
    restore();
  }
});

test("local SQLite still applies PRAGMAs and schema", async () => {
  const env = {
    CIRCUIT_LAB_DB: ":memory:",
    TURSO_DATABASE_URL: undefined,
    VERCEL: undefined,
  };
  const db = await openAccountDatabase(env);
  assert.equal(db.mode, "sqlite");
  const fkRow = await db.prepare("PRAGMA foreign_keys").get();
  assert.equal(Number(fkRow.foreign_keys), 1);
  const usersTable = await db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'users'")
    .get();
  assert.equal(usersTable?.name, "users");
  await db.exec(ACCOUNT_SCHEMA_SQL);
  await db.close();

  const reopened = await openAccountDatabase(env);
  assert.equal(reopened.mode, "sqlite");
  const fkAgain = await reopened.prepare("PRAGMA foreign_keys").get();
  assert.equal(Number(fkAgain.foreign_keys), 1);
  assert.ok(ACCOUNT_PRAGMAS_SQL.includes("foreign_keys"));
  await reopened.close();
});

test("account deletion removes owned rows without relying on remote cascades", async () => {
  const source = await import("node:fs/promises").then((fs) =>
    fs.readFile(new URL("../accounts.mjs", import.meta.url), "utf8"),
  );
  const deleteBlock = source.slice(source.indexOf('pathname === "/api/account/delete"'));
  assert.match(deleteBlock, /deleteUserSessions\.run/);
  assert.match(deleteBlock, /deleteUserLessons\.run/);
  assert.match(deleteBlock, /deleteUserProgress\.run/);
  assert.match(deleteBlock, /deleteUser\.run/);
  const lessonsBeforeUser =
    deleteBlock.indexOf("deleteUserLessons.run") < deleteBlock.indexOf("deleteUser.run");
  const progressBeforeUser =
    deleteBlock.indexOf("deleteUserProgress.run") < deleteBlock.indexOf("deleteUser.run");
  assert.ok(lessonsBeforeUser && progressBeforeUser);
});