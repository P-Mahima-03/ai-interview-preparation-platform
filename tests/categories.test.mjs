import test from "node:test";
import assert from "node:assert/strict";
import { CATEGORY_ICONS, getCategoryIcon } from "../src/lib/categories.ts";

test("defines an icon for every supported category", () => {
  const categories = [
    "java",
    "dsa",
    "sql",
    "dbms",
    "os",
    "cn",
    "oop",
    "html",
    "css",
    "javascript",
    "aptitude",
    "hr",
    "behavioral",
  ];
  for (const category of categories) {
    assert.ok(CATEGORY_ICONS[category], `Missing icon for ${category}`);
  }
});

test("returns the mapped icon for a known category", () => {
  assert.equal(getCategoryIcon("java"), CATEGORY_ICONS.java);
  assert.equal(getCategoryIcon("sql"), CATEGORY_ICONS.sql);
});

test("falls back to the code icon for unknown categories", () => {
  assert.equal(getCategoryIcon("unknown-category"), CATEGORY_ICONS.html);
});
