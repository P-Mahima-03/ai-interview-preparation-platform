import test from "node:test";
import assert from "node:assert/strict";
import { normalizeRating } from "../src/lib/interview-rubric.ts";
import { summarizeRatings } from "../src/lib/rubric-summary.ts";
test("invalid ratings excluded and weak skills identified", () => {
  assert.deepEqual(summarizeRatings({ a: 2, b: 4, c: 9 }), {
    count: 2,
    average: 3,
    weakest: ["a"],
  });
  assert.equal(summarizeRatings({}).average, 0);
});
test("ratings bounded", () => {
  assert.equal(normalizeRating(10), 5);
  assert.equal(normalizeRating(NaN), 1);
});
