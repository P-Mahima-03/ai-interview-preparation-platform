import test from "node:test";
import assert from "node:assert/strict";
import { summarizeActivity } from "../src/lib/activity-summary.ts";

test("summarizes total questions and minutes", () => {
  assert.deepEqual(
    summarizeActivity([
      { questions: 5, minutes: 10 },
      { questions: 3, minutes: 20 },
    ]),
    {
      questions: 8,
      minutes: 30,
      activeDays: 2,
      averageQuestions: 4,
    },
  );
});

test("counts only days with activity", () => {
  assert.equal(
    summarizeActivity([
      { questions: 0, minutes: 0 },
      { questions: 2, minutes: 0 },
    ]).activeDays,
    1,
  );
});

test("clamps negative values to zero", () => {
  assert.deepEqual(summarizeActivity([{ questions: -5, minutes: 10 }]), {
    questions: 0,
    minutes: 10,
    activeDays: 1,
    averageQuestions: 0,
  });
});

test("treats non-finite values as zero", () => {
  assert.deepEqual(summarizeActivity([{ questions: NaN, minutes: Infinity }]), {
    questions: 0,
    minutes: 0,
    activeDays: 0,
    averageQuestions: 0,
  });
});

test("returns zero totals for an empty list", () => {
  assert.deepEqual(summarizeActivity([]), {
    questions: 0,
    minutes: 0,
    activeDays: 0,
    averageQuestions: 0,
  });
});
