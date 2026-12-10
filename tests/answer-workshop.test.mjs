import test from "node:test";
import assert from "node:assert/strict";
import { answerMetrics } from "../src/lib/answer-metrics.ts";
import { composeAnswer } from "../src/lib/answer-structure.ts";
test("metrics handle empty text and filler tokens", () => {
  assert.equal(answerMetrics(" ").words, 0);
  assert.equal(answerMetrics("Um, I solved it.").filler, 1);
  assert.equal(answerMetrics("Um, I solved it.").words, 4);
});
test("framework omits empty sections and trims text", () =>
  assert.equal(
    composeAnswer("star", [" project ", "", "built API", " "]),
    "Situation: project\n\nAction: built API",
  ));
