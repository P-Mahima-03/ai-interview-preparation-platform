import type { StorageCheck } from "@/lib/storage-integrity";
export function IntegrityResults({ rows }: { rows: StorageCheck[] }) {
  return (
    <ul className="space-y-2">
      {rows.map((row) => (
        <li key={row.label} className="flex justify-between gap-2">
          <span>{row.label}</span>
          <span>{row.status}</span>
        </li>
      ))}
    </ul>
  );
}
