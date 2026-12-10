export function checkStorage(storage: Pick<Storage, "setItem" | "removeItem">, key: string) {
  try {
    storage.setItem(key, "1");
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
