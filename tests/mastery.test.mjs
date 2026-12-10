import test from "node:test";
import assert from "node:assert/strict";
import { categoryMastery } from "../src/lib/mastery.ts";
import { masteryPriority } from "../src/lib/mastery-priority.ts";
test("mastery counts only loaded questions and prioritizes unfinished categories", () => {
  const rows = categoryMastery(
    [
      { id: "1", category_id: "a" },
      { id: "2", category_id: "a" },
      { id: "3", category_id: "b" },
    ],
    [
      { id: "a", name: "Java" },
      { id: "b", name: "SQL" },
      { id: "c", name: "Empty" },
    ],
    new Set(["1", "missing"]),
  );
  assert.deepEqual(
    rows.map((r) => r.percent),
    [50, 0, 0],
  );
  assert.equal(masteryPriority(rows)[0].id, "b");
});
