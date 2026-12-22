import fs from 'node:fs';
import { parseCsv } from './csv/parseCsv.js';
import { toMetricRow } from './csv/toMetricRow.js';

const file = process.argv[2];
if (!file) throw new Error('Pass the CSV path as an argument');

const rows = parseCsv(fs.readFileSync(file, 'utf8')).map((raw) => toMetricRow(raw, 'test.csv'));
console.log(rows.length, 'rows');
console.log(rows[6]?.date, rows[6]?.average_viewers, typeof rows[6]?.average_viewers);
console.log(
  'total follows:',
  rows.reduce((sum, r) => sum + (r.follows ?? 0), 0),
);
