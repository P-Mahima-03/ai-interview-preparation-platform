import test from "node:test";
import assert from "node:assert/strict";
import { readinessProgress } from "../src/lib/interview-readiness.ts";
import { parseReadiness, readinessKey } from "../src/lib/readiness-storage.ts";
test("checklist ignores invalid and duplicate IDs", () =>
  assert.equal(readinessProgress(["role", "role", "bad"]).count, 1));
test("readiness storage handles corrupt data", () => {
  assert.deepEqual(parseReadiness("bad"), []);
  assert.deepEqual(parseReadiness('["role",1,"role"]'), ["role"]);
  assert.notEqual(readinessKey("a"), readinessKey("b"));
});
