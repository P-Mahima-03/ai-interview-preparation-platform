import test from "node:test";
import assert from "node:assert/strict";
import { renderErrorPage } from "../src/lib/error-page.ts";

test("renders a complete error page with retry and home actions", () => {
  const html = renderErrorPage();
  assert.ok(html.startsWith("<!doctype html>"));
  assert.match(html, /<title>This page didn't load<\/title>/);
  assert.match(html, /location\.reload\(\)/);
  assert.match(html, /href="\/">Go home<\/a>/);
});
