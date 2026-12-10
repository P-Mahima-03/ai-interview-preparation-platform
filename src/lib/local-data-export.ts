import { localDataTypes } from "./local-data.ts";
export function exportLocalData(
  storage: Pick<Storage, "getItem">,
  userId: string,
  now = new Date(),
) {
  const records: Record<string, string> = {};
  for (const type of localDataTypes) {
    const value = storage.getItem(`${type.prefix}:${userId}`);
    if (value !== null) records[type.prefix] = value;
  }
  return JSON.stringify({ version: 1, exportedAt: now.toISOString(), records }, null, 2);
}
export function clearLocalEntry(storage: Pick<Storage, "removeItem">, userId: string, key: string) {
  if (!localDataTypes.some((t) => key === `${t.prefix}:${userId}`))
    throw new Error("Unsupported local record");
  storage.removeItem(key);
}
