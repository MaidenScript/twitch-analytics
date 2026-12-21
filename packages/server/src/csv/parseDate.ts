const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function toIsoDate(label: string): string {
  const match = /^[A-Za-z]{3} ([A-Za-z]{3}) (\d{1,2}) (\d{4})$/.exec(label.trim());
  if (!match) {
    throw new Error(`Unrecognised date: "${label}"`);
  }

  const [, monthName = '', day = '', year = ''] = match;
  const month = MONTHS.indexOf(monthName) + 1;
  const iso = `${year}-${String(month).padStart(2, '0')}-${day.padStart(2, '0')}`;

  // Rejects impossible dates such as month 00 or 30 February
  const check = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(check.getTime()) || !check.toISOString().startsWith(iso)) {
    throw new Error(`Invalid date: "${label}"`);
  }

  return iso;
}
