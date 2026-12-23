import assert from "node:assert/strict";
import { test } from "node:test";
import { busiestHours } from "./digest.js";

test("each hour is listed once", () => {
  assert.deepEqual(busiestHours([3, 1, 3]), [1, 3]);
  assert.deepEqual(busiestHours([10, 2, 10]), [2, 10]);
});
