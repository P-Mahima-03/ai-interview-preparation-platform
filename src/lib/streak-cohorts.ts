export function streakCohorts(rows: { streak: number }[]) {
  const groups = [
    { label: "0 days", count: 0 },
    { label: "1–3 days", count: 0 },
    { label: "4–7 days", count: 0 },
    { label: "8+ days", count: 0 },
  ];
  for (const row of rows) {
    if (!Number.isFinite(row.streak) || row.streak < 0) continue;
    const days = Math.floor(row.streak);
    groups[days === 0 ? 0 : days <= 3 ? 1 : days <= 7 ? 2 : 3].count++;
  }
  return groups;
}
