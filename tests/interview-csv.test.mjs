import test from "node:test";
import assert from "node:assert/strict";
import { csvCell } from "../src/lib/interview-csv.ts";
test("CSV escapes quotes and spreadsheet formulas", () => {
  assert.equal(csvCell('a,"b"'), '"a,""b"""');
  assert.equal(csvCell("=1+1"), '"\'=1+1"');
  assert.equal(csvCell(null), '""');
});
