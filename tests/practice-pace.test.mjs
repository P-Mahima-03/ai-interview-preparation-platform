import test from "node:test";
import assert from "node:assert/strict";
import { practicePace } from "../src/lib/practice-pace.ts";
import { remainingPace } from "../src/lib/practice-target.ts";
test("pace includes inactive days", () =>
  assert.equal(
    practicePace([
      { questions: 4, minutes: 8 },
      { questions: 0, minutes: 0 },
    ]).dailyQuestions,
    2,
  ));
test("target rounds up and never becomes negative", () => {
  assert.equal(remainingPace(10, 3, 3).perDay, 3);
  assert.equal(remainingPace(3, 10, 3).remaining, 0);
  assert.equal(remainingPace(3, 0, 0).perDay, null);
});
