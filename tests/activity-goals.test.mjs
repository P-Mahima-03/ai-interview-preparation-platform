import test from "node:test";
import assert from "node:assert/strict";
import { summarizeActivity } from "../src/lib/activity-summary.ts";
import { goalPercent, parseActivityGoals } from "../src/lib/activity-goals.ts";
test("activity counts active days once", () =>
  assert.deepEqual(
    summarizeActivity([
      { questions: 2, minutes: 5 },
      { questions: 0, minutes: 0 },
    ]),
    { questions: 2, minutes: 5, activeDays: 1, averageQuestions: 1 },
  ));
test("goals reject invalid ranges and cap completion", () => {
  assert.equal(goalPercent(120, 60), 100);
  assert.equal(goalPercent(5, 0), 0);
  assert.deepEqual(parseActivityGoals('{"minutes":0,"days":9}'), { minutes: 60, days: 4 });
});
