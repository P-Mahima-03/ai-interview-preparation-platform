import test from "node:test";
import assert from "node:assert/strict";
import { exportLocalData, clearLocalEntry } from "../src/lib/local-data-export.ts";
import { localDataTypes } from "../src/lib/local-data.ts";

test("exports available user records with version and timestamp", () => {
  const storage = {
    getItem: (key) => (key === `${localDataTypes[0].prefix}:user-1` ? '{"score":5}' : null),
  };
  const result = JSON.parse(
    exportLocalData(storage, "user-1", new Date("2026-01-02T03:04:05.000Z")),
  );
  assert.equal(result.version, 1);
  assert.equal(result.exportedAt, "2026-01-02T03:04:05.000Z");
  assert.equal(result.records[localDataTypes[0].prefix], '{"score":5}');
});

test("exports empty records when storage has no matching entries", () => {
  const result = JSON.parse(exportLocalData({ getItem: () => null }, "user-2"));
  assert.deepEqual(result.records, {});
});

test("clears a supported user record", () => {
  let removed;
  const key = `${localDataTypes[0].prefix}:user-1`;
  clearLocalEntry(
    {
      removeItem: (value) => {
        removed = value;
      },
    },
    "user-1",
    key,
  );
  assert.equal(removed, key);
});

test("rejects unsupported or another user's record", () => {
  assert.throws(
    () => clearLocalEntry({ removeItem() {} }, "user-1", "unknown:user-1"),
    /Unsupported local record/,
  );
  assert.throws(
    () => clearLocalEntry({ removeItem() {} }, "user-1", `${localDataTypes[0].prefix}:user-2`),
    /Unsupported local record/,
  );
});
