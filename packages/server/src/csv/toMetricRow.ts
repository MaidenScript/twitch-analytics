import { METRIC_COLUMNS, type DailyMetricRow, type MetricColumn } from '../db/metricsRepo.js';
import type { RawRow } from './parseCsv.js';
import { toIsoDate } from './parseDate.js';
import { parseNumber } from './parseNumber.js';

export function toMetricRow(raw: RawRow, sourceFilename: string): DailyMetricRow {
  const label = raw.date ?? '';

  const metrics = Object.fromEntries(
    METRIC_COLUMNS.map((column) => [column, parseNumber(raw[column] ?? '', column)]),
  ) as Record<MetricColumn, number | null>;

  return {
    date: toIsoDate(label),
    raw_date_label: label,
    source_filename: sourceFilename,
    ...metrics,
  };
}
