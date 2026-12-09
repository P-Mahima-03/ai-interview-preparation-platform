import test from 'node:test';
import assert from 'node:assert/strict';
import { generateFeedback } from '../src/lib/interview-feedback.ts';
test('empty answers receive zero and no strengths', () => {
  const score = generateFeedback(['', '  ']);
  assert.equal(score.overall, 0);
  assert.deepEqual(score.strengths, []);
});
test('practice score is deterministic and bounded', () => {
  const answer = 'a detailed answer '.repeat(100);
  const result = generateFeedback([answer]);
  assert.deepEqual(result, generateFeedback([answer]));
  assert.ok(result.overall <= 100 && result.overall > 0);
});
