import test from "node:test";
import assert from "node:assert/strict";
import { previewBackup } from "../src/lib/backup-preview.ts";
import { backupSummary } from "../src/lib/backup-summary.ts";
test("recognizes only supported keys and does not expose values", () => {
  const rows = previewBackup(
    JSON.stringify({
      version: 1,
      records: {
        "intervize-reviews": "{}",
        "intervize-practice-plan": "invalid",
        unknown: "secret",
      },
    }),
  );
  assert.equal(rows.length, 2);
  assert.equal(backupSummary(rows).invalid, 1);
  assert.equal(JSON.stringify(rows).includes("secret"), false);
});
test("rejects invalid format", () => {
  assert.throws(() => previewBackup('{"version":2}'));
  assert.throws(() => previewBackup('{"version":1,"records":{"intervize-reviews":42}}'));
});
