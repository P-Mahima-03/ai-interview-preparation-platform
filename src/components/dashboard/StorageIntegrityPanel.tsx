import { useState } from "react";
import { localDataTypes } from "@/lib/local-data";
import { checkStoredJson, type StorageCheck } from "@/lib/storage-integrity";
import { integritySummary } from "@/lib/integrity-summary";
import { IntegrityResults } from "./IntegrityResults";
export function StorageIntegrityPanel({ userId }: { userId: string }) {
  const [rows, setRows] = useState<StorageCheck[]>([]);
  const summary = integritySummary(rows);
  function scan() {
    try {
      setRows(
        localDataTypes.map((t) =>
          checkStoredJson(window.localStorage, `${t.prefix}:${userId}`, t.label),
        ),
      );
    } catch {
      setRows(localDataTypes.map((t) => ({ label: t.label, status: "unavailable" })));
    }
  }
  return (
    <details className="mb-6 rounded-2xl border bg-card p-5">
      <summary className="font-bold cursor-pointer">Local record integrity</summary>
      <p>
        Checks whether saved records contain JSON objects or arrays. Does not validate every field,
        upload data or change records.
      </p>
      <button className="border rounded p-2 my-2" onClick={scan}>
        Scan local records
      </button>
      {rows.length > 0 && (
        <>
          <p role="status">
            {summary.valid} valid · {summary.invalid} invalid · {summary.missing} missing ·{" "}
            {summary.unavailable} unavailable
          </p>
          <IntegrityResults rows={rows} />
        </>
      )}
    </details>
  );
}
