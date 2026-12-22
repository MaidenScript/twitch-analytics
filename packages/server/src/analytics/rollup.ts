import type { DailyMetricRow } from '../db/metricsRepo.js';

export interface Rollup {
  days: number;
  streamed_days: number;
  follows: number;
  minutes_streamed: number;
  minutes_watched: number;
  live_views: number;
  max_viewers: number;
  average_viewers: number | null;
}

type NumericKey = Exclude<keyof DailyMetricRow, 'date' | 'raw_date_label' | 'source_filename'>;

function sum(rows: DailyMetricRow[], key: NumericKey): number {
  return rows.reduce((total, row) => total + (row[key] ?? 0), 0);
}

export function rollup(rows: DailyMetricRow[]): Rollup {
  const minutesStreamed = sum(rows, 'minutes_streamed');
  const minutes_watched = sum(rows, 'minutes_watched');

  return {
    days: rows.length,
    streamed_days: rows.filter((row) => (row.minutes_streamed ?? 0) > 0).length,
    follows: sum(rows, 'follows'),
    minutes_streamed: minutesStreamed,
    minutes_watched: minutes_watched,
    live_views: sum(rows, 'live_views'),
    max_viewers: Math.max(0, ...rows.map((row) => row.max_viewers ?? 0)),
    average_viewers: minutesStreamed > 0 ? minutes_watched / minutesStreamed : null,
  };
}
