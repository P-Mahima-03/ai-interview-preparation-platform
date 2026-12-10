import test from "node:test";
import assert from "node:assert/strict";
import { weeklyActivity } from "../src/lib/weekly-activity.ts";
test("weekly activity aggregates actual local dates and ignores old entries", () => {
  const now = new Date(2026, 11, 9, 12);
  const today = now.toISOString();
  const older = new Date(2026, 10, 1).toISOString();
  const result = weeklyActivity(
    [{ completed_at: today }, { completed_at: older }],
    [{ completed_at: today, duration_minutes: 15 }],
    now,
  );
  assert.equal(result.length, 7);
  assert.equal(result.at(-1).questions, 1);
  assert.equal(result.at(-1).minutes, 15);
  assert.equal(
    result.reduce((n, d) => n + d.questions, 0),
    1,
  );
});
