import test from "node:test";
import assert from "node:assert/strict";
import { addTask, readPlan } from "../src/lib/practice-plan.ts";
test("invalid storage recovers with defaults", () => {
  assert.deepEqual(readPlan("bad"), { target: 5, tasks: [] });
  assert.deepEqual(readPlan('{"target":999,"tasks":[]}'), { target: 5, tasks: [] });
});
test("tasks are trimmed, deduplicated and recoverable", () => {
  const plan = addTask(readPlan(null), "  SQL joins  ", "1");
  assert.equal(plan.tasks[0].title, "SQL joins");
  assert.equal(addTask(plan, "repeat", "1"), plan);
  assert.deepEqual(readPlan(JSON.stringify(plan)), plan);
});
