/**
 * One CSV cell. Values that start with = + - @ (or a tab/CR) would be run as
 * formulas by Excel and Sheets, and member names are user-controlled, so they
 * are prefixed with an apostrophe.
 */
export function csvCell(value: string | number | null | undefined): string {
  let text = value == null ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(header: string[], rows: (string | number | null | undefined)[][]): string {
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
}

/** A byte-order mark makes Excel read the file as UTF-8 (names with accents). */
const BOM = String.fromCharCode(0xfeff);

export function downloadCsv(filename: string, csv: string) {
  const url = URL.createObjectURL(new Blob([BOM + csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
