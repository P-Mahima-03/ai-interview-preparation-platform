import test from "node:test";
import assert from "node:assert/strict";
import { streakCohorts } from "../src/lib/streak-cohorts.ts";
import { streakGoal } from "../src/lib/streak-goals.ts";
test("cohort boundaries and invalid streaks", () =>
  assert.deepEqual(
    streakCohorts([0, 1, 3, 4, 7, 8, -1, NaN].map((streak) => ({ streak }))).map((g) => g.count),
    [1, 2, 2, 1],
  ));
test("goal handles completed streak and invalid targets", () => {
  assert.deepEqual(streakGoal(7, 14), { goal: 14, days: 7, remaining: 7, percent: 50 });
  assert.equal(streakGoal(20, 14).percent, 100);
  assert.equal(streakGoal(0, NaN).goal, 1);
});
