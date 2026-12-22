import fs from 'node:fs';
import { parseCsv } from './csv/parseCsv.js';
import { toMetricRow } from './csv/toMetricRow.js';
import { rollup } from './analytics/rollup.js';

const file = process.argv[2];
if (!file) throw new Error('Pass the CSV path as an argument');
const rows = parseCsv(fs.readFileSync(file, 'utf8')).map((raw) => toMetricRow(raw, 'test.csv'));

console.log('all days     :', rollup(rows, 'all'));
console.log('streamed only:', rollup(rows, 'streamed'));
