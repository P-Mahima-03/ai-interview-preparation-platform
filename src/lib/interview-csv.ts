export function csvCell(value: unknown): string {
  const raw = String(value ?? "");
  // Prevent spreadsheet formulas from executing when user text is exported.
  const safe = /^[\s]*[=+@-]/.test(raw) || /^[\t\r\n]/.test(raw) ? "'" + raw : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}
