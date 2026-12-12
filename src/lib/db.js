import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync as Database } from 'node:sqlite';

const CREATE_TASKS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    assignee TEXT NOT NULL,
    due_date TEXT NOT NULL,
    created_at TEXT NOT NULL
  )
`;

/**
 * Ustala ścieżkę do pliku bazy SQLite na podstawie zmiennej środowiskowej DATABASE_PATH.
 */
function resolveDatabasePath() {
  const configuredPath = process.env.DATABASE_PATH || './data/kanban.db';
  if (configuredPath === ':memory:') {
    return configuredPath;
  }
  return path.isAbsolute(configuredPath)
    ? configuredPath
    : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configuredPath);
}

/**
 * Zwraca aktywne połączenie z bazą SQLite.
 * Przy pierwszym wywołaniu tworzy katalog nadrzędny (np. data/) i tabelę tasks.
 */
export function getDb() {
  const dbPath = resolveDatabasePath();

  // W trybie deweloperskim Next.js (HMR) zwracamy istniejącą instancję dla tej samej ścieżki
  if (globalThis.__kanbanDb?.isOpen && globalThis.__kanbanDbPath === dbPath) {
    return globalThis.__kanbanDb;
  }

  if (globalThis.__kanbanDb?.isOpen) {
    globalThis.__kanbanDb.close();
  }

  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new Database(dbPath);
  db.exec('PRAGMA busy_timeout = 5000;');
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }
  db.exec(CREATE_TASKS_TABLE_SQL);

  globalThis.__kanbanDb = db;
  globalThis.__kanbanDbPath = dbPath;

  return db;
}