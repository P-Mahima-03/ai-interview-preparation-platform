import test from "node:test";
import assert from "node:assert/strict";
import { searchQuestions } from "../src/lib/question-search.ts";
import { toggleSelection, selectedQuestions } from "../src/lib/question-selection.ts";
test("search matches all tokens across fields", () => {
  const rows = [{ id: "a", title: "Java", question: "Explain memory", difficulty: "easy" }];
  assert.equal(searchQuestions(rows, "MEMORY java").length, 1);
  assert.equal(searchQuestions(rows, "java SQL").length, 0);
});
test("selection is bounded and preserves order", () => {
  assert.deepEqual(toggleSelection(["a"], "b", 1), ["a"]);
  assert.deepEqual(toggleSelection(["a"], "a"), []);
  assert.deepEqual(
    selectedQuestions([{ id: "a" }, { id: "b" }], ["b", "missing", "a"]).map((x) => x.id),
    ["b", "a"],
  );
});
