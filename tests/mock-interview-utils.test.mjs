import test from "node:test";
import assert from "node:assert/strict";
import { formatInterviewTime } from "../src/lib/mock-interview-utils.ts";

test("formats minutes and seconds with leading zeros", () => {
  assert.equal(formatInterviewTime(65), "01:05");
});

test("formats full minutes correctly", () => {
  assert.equal(formatInterviewTime(120), "02:00");
});

test("handles zero and negative durations safely", () => {
  assert.equal(formatInterviewTime(0), "00:00");
  assert.equal(formatInterviewTime(-10), "00:00");
});

test("handles durations longer than one hour", () => {
  assert.equal(formatInterviewTime(3661), "61:01");
});
