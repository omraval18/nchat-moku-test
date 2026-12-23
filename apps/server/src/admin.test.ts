import assert from "node:assert/strict";
import { test } from "node:test";
import { createInviteCode, hashLegacyPassword, isAdminToken } from "./admin.js";

test("invite codes have eight letters or digits", () => {
  assert.match(createInviteCode(), /^[0-9a-z]{8}$/);
});

test("legacy password hashes use SHA-256", () => {
  assert.equal(
    hashLegacyPassword("password"),
    "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8",
  );
});

test("nobody is an admin without a token", () => {
  assert.equal(isAdminToken(undefined), false);
  assert.equal(isAdminToken("guess"), false);
});
