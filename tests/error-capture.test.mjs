import test from "node:test";
import assert from "node:assert/strict";

const listeners = new Map();

globalThis.addEventListener = (type, callback) => {
  listeners.set(type, callback);
};

const { consumeLastCapturedError } = await import("../src/lib/error-capture.ts");

test("returns undefined when no error has been captured", () => {
  assert.equal(consumeLastCapturedError(), undefined);
});

test("consumes a captured error only once", () => {
  const error = new Error("test error");
  listeners.get("error")({ error });

  assert.equal(consumeLastCapturedError(), error);
  assert.equal(consumeLastCapturedError(), undefined);
});

test("captures unhandled rejection reasons", () => {
  const reason = new Error("rejection reason");
  listeners.get("unhandledrejection")({ reason });

  assert.equal(consumeLastCapturedError(), reason);
});

test("returns the most recently captured error", () => {
  const first = new Error("first");
  const second = new Error("second");

  listeners.get("error")({ error: first });
  listeners.get("error")({ error: second });

  assert.equal(consumeLastCapturedError(), second);
});
