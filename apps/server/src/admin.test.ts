import assert from "node:assert/strict";
import { test } from "node:test";
import { createInviteCode, isAdminToken } from "./admin.js";

test("invite codes have eight letters or digits", () => {
  assert.match(createInviteCode(), /^[0-9a-z]{8}$/);
});

test("nobody is an admin without a token", () => {
  assert.equal(isAdminToken(undefined), false);
  assert.equal(isAdminToken("guess"), false);
});
