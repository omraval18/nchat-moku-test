import assert from "node:assert/strict";
import { test } from "node:test";
import { createInviteCode, hashLegacyPassword, isAdminToken } from "./admin.js";

test("invite codes have eight letters or digits", () => {
  assert.match(createInviteCode(), /^[0-9a-z]{8}$/);
});

test("legacy password hashes use salted scrypt", () => {
  const first = hashLegacyPassword("password");
  const second = hashLegacyPassword("password");
  const parse = (value: string) => value.match(/^scrypt\$([0-9a-f]{32})\$([0-9a-f]{128})$/);

  assert.ok(parse(first));
  assert.ok(parse(second));
  assert.notEqual(first, second);
});

test("nobody is an admin without a token", () => {
  assert.equal(isAdminToken(undefined), false);
  assert.equal(isAdminToken("guess"), false);
});
