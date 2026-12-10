export function integritySummary(rows: { status: string }[]) {
  return {
    valid: rows.filter((r) => r.status === "valid").length,
    invalid: rows.filter((r) => r.status === "invalid").length,
    missing: rows.filter((r) => r.status === "missing").length,
    unavailable: rows.filter((r) => r.status === "unavailable").length,
  };
}
