import test from "node:test";
import assert from "node:assert/strict";
import { checkStoredJson } from "../src/lib/storage-integrity.ts";
import { integritySummary } from "../src/lib/integrity-summary.ts";
test("storage scan distinguishes missing malformed and inaccessible records", () => {
  const check = (value) => checkStoredJson({ getItem: () => value }, "key", "Record").status;
  assert.equal(check(null), "missing");
  assert.equal(check("{broken"), "invalid");
  assert.equal(check("[]"), "valid");
  assert.equal(check("42"), "invalid");
  assert.equal(
    checkStoredJson(
      {
        getItem: () => {
          throw Error();
        },
      },
      "key",
      "Record",
    ).status,
    "unavailable",
  );
});
test("summary counts statuses", () =>
  assert.deepEqual(integritySummary([{ status: "valid" }, { status: "missing" }]), {
    valid: 1,
    invalid: 0,
    missing: 1,
    unavailable: 0,
  }));
