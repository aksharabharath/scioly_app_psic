import { createClient } from "@libsql/client";
import { chmodSync, mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { dirname, resolve } from "node:path";
import { ACCOUNT_PRAGMAS_SQL, ACCOUNT_SCHEMA_SQL } from "./schema.mjs";

/** @type {typeof createClient | null} */
let tursoClientFactoryOverride = null;

/** @internal For unit tests only — restores factory when the returned function runs. */
export function __testOnly_setTursoClientFactory(factory) {
  const previous = tursoClientFactoryOverride;
  tursoClientFactoryOverride = factory;
  return () => {
    tursoClientFactoryOverride = previous;
  };
}

export function isTursoConfigured(env = process.env) {
  return typeof env.TURSO_DATABASE_URL === "string" && env.TURSO_DATABASE_URL.trim().length > 0;
}

export function isVercelRuntime(env = process.env) {
  return Boolean(env.VERCEL);
}

export function resolveLocalDatabasePath(env = process.env) {
  if (env.CIRCUIT_LAB_DB === ":memory:") return ":memory:";
  if (env.CIRCUIT_LAB_DB) return resolve(env.CIRCUIT_LAB_DB);
  return resolve(process.cwd(), ".data", "circuit-lab.sqlite");
}

export function accountsStorageConfigured(env = process.env) {
  if (isTursoConfigured(env)) return true;
  if (isVercelRuntime(env)) return false;
  return true;
}

/**
 * @returns {Promise<{ mode: 'turso' | 'sqlite', exec(sql: string): Promise<void>, prepare(sql: string): PreparedStatement, close(): Promise<void> }>}
 * @typedef {{ get(...args: any[]): Promise<object | undefined>, all(...args: any[]): Promise<object[]>, run(...args: any[]): Promise<{ lastInsertRowid: number, changes: number }> }} PreparedStatement
 */
export async function openAccountDatabase(env = process.env) {
  if (isTursoConfigured(env)) {
    const createTursoClient = tursoClientFactoryOverride ?? createClient;
    const client = createTursoClient({
      url: env.TURSO_DATABASE_URL.trim(),
      authToken: env.TURSO_AUTH_TOKEN?.trim() || undefined,
    });
    const db = {
      mode: "turso",
      async exec(sql) {
        await client.executeMultiple(sql);
      },
      prepare(sql) {
        return {
          async get(...args) {
            const result = await client.execute({ sql, args });
            return result.rows[0];
          },
          async all(...args) {
            const result = await client.execute({ sql, args });
            return result.rows;
          },
          async run(...args) {
            const result = await client.execute({ sql, args });
            return {
              lastInsertRowid: Number(result.lastInsertRowid ?? 0),
              changes: Number(result.rowsAffected ?? 0),
            };
          },
        };
      },
      async close() {
        client.close();
      },
      async transaction(fn) {
        await client.execute("BEGIN");
        try {
          await fn(db);
          await client.execute("COMMIT");
        } catch (error) {
          try {
            await client.execute("ROLLBACK");
          } catch {
            /* ignore rollback errors */
          }
          throw error;
        }
      },
    };
    // Turso HTTP/libSQL does not support connection-level PRAGMA scripts during init.
    await db.exec(ACCOUNT_SCHEMA_SQL);
    return db;
  }

  if (isVercelRuntime(env)) {
    throw new Error(
      "Account storage is not configured. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN on Vercel.",
    );
  }

  const databasePath = resolveLocalDatabasePath(env);
  if (databasePath !== ":memory:") {
    mkdirSync(dirname(databasePath), { recursive: true, mode: 0o700 });
  }
  const sqlite = new DatabaseSync(databasePath);
  if (databasePath !== ":memory:") chmodSync(databasePath, 0o600);
  sqlite.exec(ACCOUNT_PRAGMAS_SQL);
  sqlite.exec(ACCOUNT_SCHEMA_SQL);

  return {
    mode: "sqlite",
    async exec(sql) {
      sqlite.exec(sql);
    },
    prepare(sql) {
      const stmt = sqlite.prepare(sql);
      return {
        async get(...args) {
          return stmt.get(...args);
        },
        async all(...args) {
          return stmt.all(...args);
        },
        async run(...args) {
          const info = stmt.run(...args);
          return {
            lastInsertRowid: Number(info.lastInsertRowid),
            changes: Number(info.changes),
          };
        },
      };
    },
    async close() {
      sqlite.close();
    },
    async transaction(fn) {
      sqlite.exec("BEGIN IMMEDIATE");
      try {
        await fn(this);
        sqlite.exec("COMMIT");
      } catch (error) {
        try {
          sqlite.exec("ROLLBACK");
        } catch {
          /* ignore */
        }
        throw error;
      }
    },
  };
}