export function backupSummary(rows: { bytes: number; validJson: boolean }[]) {
  return {
    records: rows.length,
    bytes: rows.reduce((n, r) => n + r.bytes, 0),
    invalid: rows.filter((r) => !r.validJson).length,
  };
}
