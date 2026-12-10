import test from "node:test";
import assert from "node:assert/strict";
import { compareLearners } from "../src/lib/learner-comparison.ts";
import { rankPosition } from "../src/lib/rank-percentile.ts";
test("positive differences favor first learner", () =>
  assert.deepEqual(
    compareLearners(
      { id: "a", name: "A", xp: 20, streak: 2, rank: 1 },
      { id: "b", name: "B", xp: 10, streak: 4, rank: 2 },
    ),
    { xp: 10, streak: -2, rank: 1 },
  ));
test("rank position validates bounds", () => {
  assert.equal(rankPosition(1, 10), 100);
  assert.equal(rankPosition(10, 10), 10);
  assert.equal(rankPosition(0, 10), null);
});
