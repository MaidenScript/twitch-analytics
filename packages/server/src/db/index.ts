import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type BetterSqlite3 from 'better-sqlite3';
import Database from 'better-sqlite3';
import dotenv from 'dotenv';

// in ESM, derive this file's directory from import.meta.url instead of __dirname.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Points to root folder
const repoRoot = path.resolve(__dirname, '../../../..');
dotenv.config({ path: path.join(repoRoot, '.env') });

const configuredPath = process.env.DATABASE_URL ?? './data/analytics.db';
const dbPath = path.isAbsolute(configuredPath)
  ? configuredPath
  : path.resolve(repoRoot, configuredPath);

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db: BetterSqlite3.Database = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
