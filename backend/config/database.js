const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const configuredPath = process.env.DB_PATH || './database/expensex.sqlite';
const dbFilePath = path.isAbsolute(configuredPath)
  ? configuredPath
  : path.resolve(__dirname, '..', configuredPath);

// Ensure parent directory exists before opening SQLite file
fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });

const db = new DatabaseSync(dbFilePath);

// Enforce SQLite foreign key constraints and enable WAL mode for concurrency
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

function runMigrations() {
  // Preserve existing users table records while safely adding user_mode if missing
  const columns = db.prepare('PRAGMA table_info(users)').all();
  const hasUserMode = columns.some((col) => col.name === 'user_mode');
  if (!hasUserMode) {
    db.exec(
      "ALTER TABLE users ADD COLUMN user_mode TEXT CHECK (user_mode IS NULL OR user_mode IN ('student', 'gym_owner', 'working_professional', 'company'));"
    );
  }
}

function initDatabase() {
  const schemaPath = path.resolve(__dirname, '../database/schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);
  runMigrations();
}

module.exports = { db, initDatabase, dbFilePath };
