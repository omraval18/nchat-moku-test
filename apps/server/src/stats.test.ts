import assert from "node:assert/strict";
import { test } from "node:test";
import { median, sortedCounts } from "./stats.js";

test("counts are sorted numerically without mutating the input", () => {
  const counts = [10, 2, 1];
  assert.deepEqual(sortedCounts(counts), [1, 2, 10]);
  assert.deepEqual(counts, [10, 2, 1]);
});

test("the median is the middle count", () => {
  assert.equal(median([10, 2, 1]), 2);
  assert.equal(median([]), 0);
});
