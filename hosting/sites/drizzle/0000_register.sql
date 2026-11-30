CREATE TABLE IF NOT EXISTS licenses (
  id TEXT PRIMARY KEY,
  document TEXT NOT NULL CHECK (json_valid(document)),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
  period_key TEXT NOT NULL UNIQUE
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS import_batches (
  id INTEGER PRIMARY KEY,
  document TEXT NOT NULL CHECK (json_valid(document))
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS bootstrap_state (
  name TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL
);
