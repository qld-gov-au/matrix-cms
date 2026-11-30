import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDate } from "./index.js";

test("formatDate uses Australian format", () => {
  assert.equal(formatDate(new Date(2026, 0, 31)), "31 January 2026");
});
