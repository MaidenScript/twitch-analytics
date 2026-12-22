import { METRIC_COLUMNS } from '../db/metricsRepo.js';

export function headerToColumn(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replace('%', 'pct')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function checkHeaders(headers: string[]): void {
  const found = new Set(headers.map(headerToColumn));

  if (!found.has('date')) {
    throw new Error('CSV has no "Date" column');
  }

  const missing = METRIC_COLUMNS.filter((column) => !found.has(column));
  if (missing.length > 0) {
    throw new Error(`CSV is missing columns: ${missing.join(', ')}`);
  }
}
