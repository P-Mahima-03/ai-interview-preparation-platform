import { useState } from "react";
import { checkStorage } from "@/lib/storage-health";
import { formatStorageBytes } from "@/lib/storage-size";
import { inspectLocalData } from "@/lib/local-data";
import { Button } from "@/components/ui/button";
export function StorageHealthPanel({ userId }: { userId: string }) {
  const [status, setStatus] = useState<string | null>(null);
  function inspect() {
    try {
      const ok = checkStorage(localStorage, `intervize-probe:${crypto.randomUUID()}`);
      const entries = inspectLocalData(localStorage, userId);
      setStatus(
        `${ok ? "Storage writable" : "Storage write failed"} · ${formatStorageBytes(entries.reduce((sum, e) => sum + e.bytes, 0))} in recognized records`,
      );
    } catch {
      setStatus("Browser storage cannot be accessed.");
    }
  }
  return (
    <section className="mb-5 rounded-2xl border bg-card p-5">
      <h2 className="font-bold">Browser storage health</h2>
      <p className="my-2 text-sm text-muted-foreground">
        Check whether local storage is writable and estimate the size of your recognized records.
      </p>
      <Button variant="outline" onClick={inspect}>
        Check storage
      </Button>
      {status && (
        <p className="mt-2" role="status">
          {status}
        </p>
      )}
    </section>
  );
}
