import assert from "node:assert/strict";
import { test } from "node:test";
import { createInviteCode, handleAdmin, isAdminToken } from "./admin.js";
import type { IncomingMessage, ServerResponse } from "node:http";

function response() {
  const result: { statusCode: number; body: string; headers: Record<string, string> } = {
    statusCode: 200,
    body: "",
    headers: {},
  };
  return {
    result,
    res: {
      statusCode: 200,
      setHeader: (key: string, value: string) => { result.headers[key] = value; },
      end: (body?: string | Buffer) => { result.body = String(body ?? ""); },
    } as unknown as ServerResponse,
  };
}


test("invite codes have eight letters or digits", () => {
  assert.match(createInviteCode(), /^[0-9a-z]{8}$/);
});

test("admin users search passes the name as a SQL parameter", async () => {
  let captured: { sql: string; values: string[] } | undefined;
  const { res, result } = response();
  await handleAdmin({ url: "/admin/users?name=x%27%20OR%201%3D1--" } as IncomingMessage, res, {
    query: async (sql, values) => { captured = { sql, values }; return { rows: [] }; },
    execFile: (() => {}) as never,
  });
  assert.match(captured!.sql, /username like \$1/);
  assert.deepEqual(captured!.values, ["%x' OR 1=1--%"]);
  assert.equal(result.body, "[]");
});

test("admin export uses literal argv and rejects unsafe names", async () => {
  let captured: string[] | undefined;
  const { res } = response();
  await handleAdmin({ url: "/admin/export?name=alice-1" } as IncomingMessage, res, {
    query: async () => ({ rows: [] }),
    execFile: ((_file: string, args: string[]) => { captured = args; }) as never,
  });
  assert.deepEqual(captured, ["-czf", "/tmp/export-alice-1.tgz", "./uploads/alice-1"]);

  const invalid = response();
  await handleAdmin({ url: "/admin/export?name=../../etc" } as IncomingMessage, invalid.res, {
    query: async () => ({ rows: [] }),
    execFile: (() => assert.fail("must not execute")) as never,
  });
  assert.equal(invalid.res.statusCode, 400);
});

test("nobody is an admin without a token", () => {
  assert.equal(isAdminToken(undefined), false);
  assert.equal(isAdminToken("guess"), false);
});
