export function parseNumber(raw: string, column: string): number | null {
  const text = raw.trim();
  if (text === '') {
    return null;
  }

  const value = Number(text);
  if (Number.isNaN(value)) {
    throw new Error(`Column "${column}" has a non-numeric value: "${raw}"`);
  }

  return value;
}
