import fs from 'node:fs';
import { parseCsv } from './csv/parseCsv.js';

const file = process.argv[2];
if (!file) throw new Error('Pass the CSV path as an argument');

const rows = parseCsv(fs.readFileSync(file, 'utf8'));
console.log(rows.length, 'rows');
console.log(rows[0]);
