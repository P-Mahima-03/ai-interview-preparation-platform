import test from "node:test";
import assert from "node:assert/strict";
import { rankLearners } from "../src/lib/leaderboard-rank.ts";
test("ties share competition rank and stable ordering", () => {
  const rows = rankLearners(
    [
      { id: "b", full_name: null, xp: 20, daily_streak: 0 },
      { id: "a", full_name: " A ", xp: 20, daily_streak: 2 },
      { id: "c", full_name: "C", xp: 10, daily_streak: 4 },
    ],
    "a",
  );
  assert.deepEqual(
    rows.map((r) => r.rank),
    [1, 1, 3],
  );
  assert.equal(rows[0].name, "A");
  assert.equal(rows[0].isMe, true);
});
