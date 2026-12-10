import test from "node:test";
import assert from "node:assert/strict";
import { reportLovableError } from "../src/lib/lovable-error-reporting.ts";

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");

function restoreWindow() {
  if (originalWindow) {
    Object.defineProperty(globalThis, "window", originalWindow);
  } else {
    delete globalThis.window;
  }
}

test("does nothing during server-side rendering", () => {
  delete globalThis.window;
  try {
    assert.doesNotThrow(() => reportLovableError(new Error("SSR error")));
  } finally {
    restoreWindow();
  }
});

test("reports errors with route and boundary metadata", () => {
  const calls = [];
  globalThis.window = {
    location: { pathname: "/dashboard" },
    __lovableEvents: {
      captureException: (...args) => calls.push(args),
    },
  };

  try {
    const error = new Error("Test error");
    reportLovableError(error, { userId: "test-user" });

    assert.equal(calls.length, 1);
    assert.equal(calls[0][0], error);
    assert.deepEqual(calls[0][1], {
      source: "react_error_boundary",
      route: "/dashboard",
      userId: "test-user",
    });
    assert.deepEqual(calls[0][2], {
      mechanism: "react_error_boundary",
      handled: false,
      severity: "error",
    });
  } finally {
    restoreWindow();
  }
});

test("safely handles a missing error reporting hook", () => {
  globalThis.window = { location: { pathname: "/" } };
  try {
    assert.doesNotThrow(() => reportLovableError("Test error"));
  } finally {
    restoreWindow();
  }
});
