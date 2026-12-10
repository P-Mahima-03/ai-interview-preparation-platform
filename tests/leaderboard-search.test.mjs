import test from "node:test";
import assert from "node:assert/strict";
import { filterLearners } from "../src/lib/leaderboard-search.ts";
test("search combines name, streak and account filters", () => {
  const rows = [
    { id: "a", name: "Alex", streak: 7, isMe: true, rank: 1, xp: 10 },
    { id: "b", name: "Alexis", streak: 2, isMe: false, rank: 2, xp: 5 },
  ];
  assert.deepEqual(filterLearners(rows, " ALEX ", 5, true), [rows[0]]);
  assert.equal(filterLearners(rows, "missing", 0, false).length, 0);
});
