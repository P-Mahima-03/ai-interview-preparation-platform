import test from "node:test";
import assert from "node:assert/strict";
import { answerMetrics } from "../src/lib/answer-metrics.ts";

test("counts words and sentences correctly", () => {
  assert.deepEqual(answerMetrics("Hello world. How are you?"), {
    words: 5,
    sentences: 2,
    filler: 0,
    estimatedSeconds: 3,
  });
});

test("counts supported filler words case-insensitively", () => {
  assert.equal(answerMetrics("UM uh Erm basically actually").filler, 5);
});

test("calculates speaking time using custom words per minute", () => {
  assert.equal(answerMetrics("one two three four", 120).estimatedSeconds, 2);
});

test("handles zero and negative speaking rates safely", () => {
  assert.equal(answerMetrics("one two", 0).estimatedSeconds, 120);
  assert.equal(answerMetrics("one two", -10).estimatedSeconds, 120);
});

test("handles empty and whitespace-only input", () => {
  assert.deepEqual(answerMetrics("   "), {
    words: 0,
    sentences: 0,
    filler: 0,
    estimatedSeconds: 0,
  });
});
