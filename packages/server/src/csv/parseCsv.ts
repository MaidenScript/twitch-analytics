import Papa from 'papaparse';
import { checkHeaders, headerToColumn } from './headers.js';

export type RawRow = Record<string, string>;

export function parseCsv(text: string): RawRow[] {
  const result = Papa.parse<RawRow>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: headerToColumn,
  });

  const [firstError] = result.errors;
  if (firstError) {
    throw new Error(
      `CSV problem near datra row ${(firstError.row ?? 0) + 1}: ${firstError.message}`,
    );
  }

  checkHeaders(result.meta.fields ?? []);
  return result.data;
}
