import { localDataTypes } from "./local-data.ts";
export function previewBackup(text: string) {
  if (text.length > 2_000_000) throw new Error("Backup exceeds the 2 MB character limit");
  const value: unknown = JSON.parse(text);
  if (!value || typeof value !== "object") throw new Error("Invalid backup");
  const data = value as Record<string, unknown>;
  if (
    data.version !== 1 ||
    !data.records ||
    typeof data.records !== "object" ||
    Array.isArray(data.records)
  )
    throw new Error("Unsupported backup format");
  const records = data.records as Record<string, unknown>;
  return localDataTypes
    .filter((t) => Object.hasOwn(records, t.prefix))
    .map((t) => {
      const raw = records[t.prefix];
      if (typeof raw !== "string") throw new Error(`Invalid ${t.label} record`);
      let validJson = true;
      try {
        JSON.parse(raw);
      } catch {
        validJson = false;
      }
      return { label: t.label, bytes: new TextEncoder().encode(raw).length, validJson };
    });
}
