import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDate, onDomReady, xssSafeContent } from "./index.js";

test("formatDate uses Australian format", () => {
  assert.equal(formatDate(new Date(2026, 0, 31)), "31 January 2026");
});

test("xssSafeContent escapes HTML in text and attributes", () => {
  assert.equal(
    xssSafeContent(`<img src="x" onerror='alert(1)'>&`),
    "&lt;img src=&quot;x&quot; onerror=&#039;alert(1)&#039;&gt;&amp;",
  );
  assert.equal(xssSafeContent(0), "0");
  assert.equal(xssSafeContent(null), "");
});

test("onDomReady waits for DOMContentLoaded while the document is loading", (t) => {
  const listeners = [];
  const previousDocument = globalThis.document;
  globalThis.document = {
    readyState: "loading",
    addEventListener: (...args) => listeners.push(args),
  };
  t.after(() => {
    globalThis.document = previousDocument;
  });

  let calls = 0;
  onDomReady(() => calls++);

  assert.equal(calls, 0);
  assert.equal(listeners[0][0], "DOMContentLoaded");
  assert.deepEqual(listeners[0][2], { once: true });
  listeners[0][1]();
  assert.equal(calls, 1);

  document.readyState = "complete";
  onDomReady(() => calls++);
  assert.equal(calls, 2);
});
