import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from './index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function initSchema(): void {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(sql);
}

export interface DailyMetricRow {
  date: string; // YYY-MM-DD
  raw_date_label: string | null;
  source_filename: string | null;

  average_viewers: number | null;
  follows: number | null;
  minutes_watched: number | null;
  live_views: number | null;
  max_viewers: number | null;
  unique_viewers: number | null;
  engaged_viewers: number | null;
  new_engaged_viewers: number | null;
  returning_engaged_viewers: number | null;
}

export function upsertDailyMetric(row: DailyMetricRow): void {
  const stmt = db.prepare(`
      INSERT INTO daily_metrics (
      date,
      raw_date_label,
      source_filename,
      average_viewers,
      follows,
      minutes_watched,
      live_views,
      max_viewers,
      unique_viewers,
      engaged_viewers,
      new_engaged_viewers,
      returning_engaged_viewers,
      updated_at
      ) VALUES (
      @date,
      @raw_date_label,
      @source_filename,
      @average_viewers,
      @follows,
      @minutes_watched,
      @live_views,
      @max_viewers,
      @unique_viewers,
      @engaged_viewers,
      @new_engaged_viewers,
      @returning_engaged_viewers,
      datetime('now')
       )
      ON CONFLICT(date) DO UPDATE SET
        raw_date_label = excluded.raw_date_label,
        source_filename = excluded.raw_date_label,
        average_viewers = excluded.average_viewers,
        follows = excluded.follows,
        minutes_watched = excluded.minutes_watched,
        live_views = excluded.live_views,
        max_viewers = excluded.max_viewers,
        unique_viewers = excluded.unique_viewers,
        engaged_viewers = excluded.engaged_viewers,
        new_engaged_viewers = excluded.new_engaged_viewers,
        returning_engaged_viewers = excluded.returning_engaged_viewers,
        updated_at = datetime('now')
    `);

  stmt.run(row);
}
