export type StorageCheck = {
  label: string;
  status: "missing" | "valid" | "invalid" | "unavailable";
};
export function checkStoredJson(
  storage: Pick<Storage, "getItem">,
  key: string,
  label: string,
): StorageCheck {
  try {
    const raw = storage.getItem(key);
    if (raw === null) return { label, status: "missing" };
    try {
      const value: unknown = JSON.parse(raw);
      return { label, status: value !== null && typeof value === "object" ? "valid" : "invalid" };
    } catch {
      return { label, status: "invalid" };
    }
  } catch {
    return { label, status: "unavailable" };
  }
}
