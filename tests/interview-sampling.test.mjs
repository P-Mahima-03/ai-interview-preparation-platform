import test from "node:test";
import assert from "node:assert/strict";
import { sampleQuestions } from "../src/lib/interview-sampling.ts";
test("samples without replacement and leaves input unchanged", () => {
  const input = [1, 2, 3, 4];
  const result = sampleQuestions(input, 3, () => 0.2);
  assert.equal(new Set(result).size, 3);
  assert.deepEqual(input, [1, 2, 3, 4]);
  assert.equal(sampleQuestions(input, 10).length, 4);
  assert.deepEqual(sampleQuestions(input, 0), []);
});
