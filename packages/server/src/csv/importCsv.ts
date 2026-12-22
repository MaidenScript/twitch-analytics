import { upsertDailyMetrics } from '../db/metricsRepo.js';
import { parseCsv } from './parseCsv.js';
import { toMetricRow } from './toMetricRow.js';

export function importCsv(text: string, sourceFilename: string): { rowsImported: number } {
  const rows = parseCsv(text).map((raw) => toMetricRow(raw, sourceFilename));
  upsertDailyMetrics(rows);
  return { rowsImported: rows.length };
}
