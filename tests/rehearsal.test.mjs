import test from "node:test";
import assert from "node:assert/strict";
import { rehearsalClock, rehearsalRemaining } from "../src/lib/rehearsal-timing.ts";
import { rehearsalPrompts } from "../src/lib/rehearsal-prompts.ts";
test("timer rounds up and stops at zero", () => {
  assert.equal(rehearsalRemaining(3000, 2001), 1);
  assert.equal(rehearsalRemaining(3000, 4000), 0);
  assert.equal(rehearsalClock(65), "1:05");
});
test("prompts have unique ids and positive durations", () => {
  assert.equal(new Set(rehearsalPrompts.map((p) => p.id)).size, rehearsalPrompts.length);
  assert.ok(rehearsalPrompts.every((p) => p.seconds > 0));
});
