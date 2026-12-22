import type { DailyMetricRow } from '../db/metricsRepo.js';

export type DayMode = 'all' | 'streamed';

export interface Rollup {
  days: number;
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

export function selectDays(rows: DailyMetricRow[], mode: DayMode): DailyMetricRow[] {
  return mode === 'streamed' ? rows.filter((row) => (row.minutes_streamed ?? 0) > 0) : rows;
}

export function rollup(rows: DailyMetricRow[], mode: DayMode): Rollup {
  const days = selectDays(rows, mode);
  const minutesStreamed = sum(days, 'minutes_streamed');
  const minutes_watched = sum(days, 'minutes_watched');

  return {
    days: days.length,
    follows: sum(days, 'follows'),
    minutes_streamed: minutesStreamed,
    minutes_watched: minutes_watched,
    live_views: sum(days, 'live_views'),
    max_viewers: Math.max(0, ...days.map((row) => row.max_viewers ?? 0)),
    average_viewers: minutesStreamed > 0 ? minutes_watched / minutesStreamed : null,
  };
}
