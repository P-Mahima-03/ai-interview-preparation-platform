import test from "node:test";
import assert from "node:assert/strict";
import { buildRecallDeck } from "../src/lib/recall-deck.ts";
import { recallResults } from "../src/lib/recall-results.ts";
test("recall excludes missing answers and filters difficulty", () => {
  const cards = [
    { id: "1", title: "A", question: "A", answer: "yes", difficulty: "easy" },
    { id: "2", title: "B", question: "B", answer: null, difficulty: "easy" },
  ];
  assert.equal(buildRecallDeck(cards, "easy").length, 1);
  assert.equal(buildRecallDeck(cards, "hard").length, 0);
});
test("recall grades are self assessed", () => {
  assert.equal(recallResults({ a: "remembered", b: "retry" }).percent, 50);
  assert.equal(recallResults({}).percent, 0);
});
