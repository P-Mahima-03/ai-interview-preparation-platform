import test from "node:test";
import assert from "node:assert/strict";
import { checkStorage } from "../src/lib/storage-health.ts";
import { formatStorageBytes } from "../src/lib/storage-size.ts";
test("probe cleans up and catches storage denial", () => {
  const map = new Map();
  assert.equal(
    checkStorage({ setItem: (k, v) => map.set(k, v), removeItem: (k) => map.delete(k) }, "probe"),
    true,
  );
  assert.equal(map.size, 0);
  assert.equal(
    checkStorage(
      {
        setItem: () => {
          throw Error();
        },
        removeItem: () => {},
      },
      "probe",
    ),
    false,
  );
});
test("size formatting uses binary units", () => assert.equal(formatStorageBytes(1024), "1.0 KiB"));
