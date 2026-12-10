import test from "node:test";
import assert from "node:assert/strict";
import { studyBudget } from "../src/lib/study-budget.ts";
import { allocateStudy } from "../src/lib/study-allocation.ts";
test("weekly budget clamps invalid values", () => {
  assert.deepEqual(studyBudget(45, 5), { daily: 45, days: 5, total: 225 });
  assert.equal(studyBudget(-5, 10).total, 0);
});
test("allocation preserves total and handles zero weights", () => {
  assert.deepEqual(allocateStudy(10, [1, 1, 1]), [4, 3, 3]);
  assert.deepEqual(allocateStudy(10, [0, 0]), [0, 0]);
});
