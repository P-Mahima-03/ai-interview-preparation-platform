import test from "node:test";
import assert from "node:assert/strict";
import { rankingBands } from "../src/lib/ranking-bands.ts";
import { rankingComparison } from "../src/lib/ranking-comparison.ts";
const rows = [
  { id: "a", xp: 500, rank: 1, isMe: false },
  { id: "b", xp: 100, rank: 2, isMe: true },
  { id: "c", xp: 100, rank: 2, isMe: false },
];
test("bands include boundary scores", () =>
  assert.deepEqual(
    rankingBands(rows).map((b) => b.count),
    [0, 2, 1, 0],
  ));
test("comparison handles ties and missing account", () => {
  assert.deepEqual(rankingComparison(rows), { rank: 2, ahead: 1, tied: 1, gap: 400 });
  assert.equal(rankingComparison([]), null);
});
