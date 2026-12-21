/** SQLite schema shared by local file DB and Turso (libSQL). */
export const ACCOUNT_SCHEMA_SQL = `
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
`;

export const ACCOUNT_PRAGMAS_SQL = "PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 2500;";