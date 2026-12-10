import test from "node:test";
import assert from "node:assert/strict";
import { answerFrameworks, composeAnswer } from "../src/lib/answer-structure.ts";

test("exposes STAR and technical frameworks with four sections each", () => {
  assert.equal(answerFrameworks.star.sections.length, 4);
  assert.equal(answerFrameworks.technical.sections.length, 4);
});

test("composes all STAR sections in the correct order", () => {
  assert.equal(
    composeAnswer("star", ["Context", "Responsibility", "Implementation", "Outcome"]),
    "Situation: Context\n\nTask: Responsibility\n\nAction: Implementation\n\nResult: Outcome",
  );
});

test("composes technical explanations using their section labels", () => {
  assert.equal(
    composeAnswer("technical", ["Bug", "Debugging", "Performance", "Unit tests"]),
    "Problem: Bug\n\nApproach: Debugging\n\nTrade-offs: Performance\n\nValidation: Unit tests",
  );
});

test("ignores input sections beyond the selected framework", () => {
  assert.equal(
    composeAnswer("star", ["Context", "Task", "Action", "Result", "Extra"]),
    "Situation: Context\n\nTask: Task\n\nAction: Action\n\nResult: Result",
  );
});
