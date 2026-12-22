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

export const METRIC_COLUMNS = [
  'average_viewers',
  'follows',
  'minutes_streamed',
  'minutes_watched',
  'live_views',
  'max_viewers',
  'unique_viewers',
  'engaged_viewers',
  'hosts_and_raids_viewers_pct',
  'chatters',
  'chat_messages',
  'clips_created',
  'clip_views',
  'featured_clip_views',
  'unfeatured_clip_views',
  'ad_breaks_minutes',
  'ad_time_seconds_per_hour',
  'sub_revenue',
  'prime_revenue',
  'gifted_subs_revenue',
  'bits_revenue',
  'ad_revenue',
  'turbo_revenue',
  'game_sales_revenue',
  'extensions_revenue',
  'bounties_revenue',
  'other_bits_interactions_revenue',
  'new_engaged_viewers',
  'returning_engaged_viewers',
  'prime_subs',
  'total_paid_subs',
  'tier_1_subs',
  'tier_2_subs',
  'tier_3_subs',
  'total_gifted_subs',
  'gifted_tier_1_subs',
  'gifted_tier_2_subs',
  'gifted_tier_3_subs',
  'total_multi_month_gifted_subs',
  'multi_month_gifted_tier_1_subs',
  'multi_month_gifted_tier_2_subs',
  'multi_month_gifted_tier_3_subs',
] as const;

export type MetricColumn = (typeof METRIC_COLUMNS)[number];

export type DailyMetricRow = {
  date: string; // YYYY-MM-DD
  raw_date_label: string | null;
  source_filename: string | null;
} & Record<MetricColumn, number | null>;

const ALL_COLUMNS = ['date', 'raw_date_label', 'source_filename', ...METRIC_COLUMNS];

const columnList = ALL_COLUMNS.join(', ');
const valueList = ALL_COLUMNS.map((column) => `@${column}`).join(', ');
const updateList = ALL_COLUMNS.filter((column) => column !== 'date')
  .map((column) => `${column} = excluded.${column}`)
  .join(', ');

export function upsertDailyMetric(row: DailyMetricRow): void {
  const stmt = db.prepare(`
    INSERT INTO daily_metrics (${columnList})
    VALUES (${valueList})
    ON CONFLICT(date) DO UPDATE SET ${updateList}, updated_at = datetime('now')
  `);

  stmt.run(row);
}

export function upsertDailyMetrics(rows: DailyMetricRow[]): void {
  const saveAll = db.transaction((items: DailyMetricRow[]) => {
    for (const item of items) {
      upsertDailyMetric(item);
    }
  });

  saveAll(rows);
}

export function getDailyMetrics(from?: string, to?: string): DailyMetricRow[] {
  const conditions: string[] = [];
  const params: string[] = [];

  if (from) {
    conditions.push('date >= ?');
    params.push(from);
  }

  if (to) {
    conditions.push('date <= ?');
    params.push(to);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `SELECT ${columnList} FROM daily_metrics ${where} ORDER BY date`;

  return db.prepare(sql).all(...params) as DailyMetricRow[];
}
