import test from "node:test";
import assert from "node:assert/strict";
import { rateReview, dueReviews } from "../src/lib/review-schedule.ts";
import { parseReviews } from "../src/lib/review-storage.ts";
test("review rating changes interval and due order", () => {
  const first = rateReview("a", undefined, "good", 0);
  assert.equal(first.interval, 2);
  assert.equal(rateReview("a", first, "good", 0).interval, 4);
  const retry = rateReview("b", undefined, "again", 0);
  assert.deepEqual(dueReviews([first, retry], 600000), [retry]);
});
test("invalid and duplicate review records are rejected", () => {
  const record = rateReview("a", undefined, "hard", 0);
  assert.deepEqual(parseReviews(JSON.stringify([record, record, { id: "x" }])), [record]);
  assert.deepEqual(parseReviews("bad"), []);
});
