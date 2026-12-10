import test from "node:test";
import assert from "node:assert/strict";
import { consistency } from "../src/lib/consistency.ts";
import { activityHighlights } from "../src/lib/activity-highlights.ts";
test("counts active days and trailing streak", () => {
  const days = [
    { day: "A", questions: 1, minutes: 0 },
    { day: "B", questions: 0, minutes: 0 },
    { day: "C", questions: 0, minutes: 5 },
  ];
  assert.deepEqual(consistency(days), { activeDays: 2, streak: 1, percent: 67 });
  assert.equal(activityHighlights(days).best.day, "A");
  assert.equal(activityHighlights([]).best, null);
});
