import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalizeUserIds } from "./ws.js";

test("canonicalizes direct connection user IDs independently of sender order", () => {
  assert.deepEqual(canonicalizeUserIds("user-z", "user-a"), ["user-a", "user-z"]);
  assert.deepEqual(canonicalizeUserIds("user-a", "user-z"), ["user-a", "user-z"]);
});
