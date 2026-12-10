import { useBackupPreview } from "@/hooks/use-backup-preview";
import { backupSummary } from "@/lib/backup-summary";
import { Button } from "@/components/ui/button";
export function BackupPreview() {
  const state = useBackupPreview();
  const summary = state.rows && backupSummary(state.rows);
  return (
    <section className="mb-6 rounded-2xl border bg-card p-5">
      <h2 className="font-bold">Inspect a local backup</h2>
      <p className="my-2 text-sm text-muted-foreground">
        Check exported JSON on this device without importing, uploading or displaying private
        answers. JSON syntax checks do not guarantee valid record contents.
      </p>
      <input
        aria-label="Select backup JSON"
        type="file"
        accept=".json,application/json"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void state.inspect(file);
          e.target.value = "";
        }}
      />
      <Button variant="outline" size="sm" onClick={state.clear}>
        Clear preview
      </Button>
      {state.loading && <p role="status">Reading backup…</p>}
      {state.error && (
        <p role="alert" className="text-destructive">
          {state.error}
        </p>
      )}
      {summary && (
        <>
          <p className="my-2 text-sm">
            {summary.records} recognized records · {summary.bytes} bytes · {summary.invalid}{" "}
            malformed JSON records
          </p>
          <ul>
            {state.rows?.map((r) => (
              <li key={r.label} className="border-t py-2 text-sm">
                {r.label}: {r.bytes} bytes ({r.validJson ? "JSON readable" : "invalid JSON"})
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
