import assert from "node:assert/strict";
import type { IncomingMessage, ServerResponse } from "node:http";
import { test } from "node:test";
import { handleHttp } from "./http.js";

test("GET /health returns ok and server uptime in seconds", async () => {
  let statusCode: number | undefined;
  let responseBody = "";
  const req = { method: "GET", url: "/health" } as IncomingMessage;
  const res = {
    writeHead(code: number) {
      statusCode = code;
    },
    end(body: string) {
      responseBody = body;
    },
  } as ServerResponse;

  const before = process.uptime();
  await handleHttp(req, res, {} as never);
  const after = process.uptime();
  const body = JSON.parse(responseBody) as { ok: boolean; uptime: number };

  assert.equal(statusCode, 200);
  assert.equal(body.ok, true);
  assert.equal(typeof body.uptime, "number");
  assert.ok(body.uptime >= before && body.uptime <= after);
});
