import { useState } from "react";
import { useLocalData } from "@/hooks/use-local-data";
import { Button } from "@/components/ui/button";
export function LocalDataPanel({ userId }: { userId: string }) {
  const { entries, error, refresh, remove, download } = useLocalData(userId);
  const [pending, setPending] = useState<string | null>(null);
  return (
    <section className="mb-6 rounded-2xl border bg-card p-5">
      <h2 className="font-bold">Browser data</h2>
      <p className="text-sm text-muted-foreground">
        Manage records stored on this device. Server data is unaffected. Exports may contain private
        answers; keep them secure. Reload after clearing to reset any open views.
      </p>
      <div className="my-3 flex gap-2">
        <Button variant="outline" onClick={refresh}>
          Refresh
        </Button>
        <Button disabled={!entries.some((e) => e.present)} onClick={download}>
          Export local records
        </Button>
      </div>
      <ul className="divide-y">
        {entries.map((e) => (
          <li key={e.key} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <div>
              <p className="text-sm font-medium">{e.label}</p>
              <p className="text-xs text-muted-foreground">
                {e.present ? `${e.bytes} bytes` : "Not stored"}
              </p>
            </div>
            {pending === e.key ? (
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    remove(e.key);
                    setPending(null);
                  }}
                >
                  Confirm removal
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPending(null)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                disabled={!e.present}
                onClick={() => setPending(e.key)}
              >
                Remove
              </Button>
            )}
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
