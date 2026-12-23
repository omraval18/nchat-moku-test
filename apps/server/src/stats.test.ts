import assert from "node:assert/strict";
import { test } from "node:test";
import { median, sortedCounts } from "./stats.js";

test("counts are sorted", () => {
  assert.deepEqual(sortedCounts([3, 1, 2]), [1, 2, 3]);
});

test("the median is the middle count", () => {
  assert.equal(median([5, 1, 3]), 3);
});
