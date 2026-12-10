import test from "node:test";
import assert from "node:assert/strict";
import { inspectLocalData } from "../src/lib/local-data.ts";
import { exportLocalData, clearLocalEntry } from "../src/lib/local-data-export.ts";
test("local records only include the selected account", () => {
  const values = new Map([
    ["intervize-reviews:a", "[]"],
    ["intervize-reviews:b", "private"],
  ]);
  const storage = { getItem: (k) => values.get(k) ?? null, removeItem: (k) => values.delete(k) };
  assert.equal(inspectLocalData(storage, "a").filter((e) => e.present).length, 1);
  assert.deepEqual(JSON.parse(exportLocalData(storage, "a", new Date(0))).records, {
    "intervize-reviews": "[]",
  });
  assert.throws(() => clearLocalEntry(storage, "a", "intervize-reviews:b"));
  clearLocalEntry(storage, "a", "intervize-reviews:a");
  assert.equal(values.size, 1);
});
