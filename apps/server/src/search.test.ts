import assert from "node:assert/strict";
import { test } from "node:test";
import type { Pool } from "pg";
import { searchMessages } from "./search.js";

function mockPool(rows: Array<{ id: string; body: string }>) {
  const calls: Array<{ query: string; values: unknown[] }> = [];
  const pool = {
    query: async (query: string, values: unknown[]) => {
      calls.push({ query, values });
      return { rows };
    },
  } as unknown as Pool;
  return { pool, calls };
}

test("search scopes by user, scores each matched word, and passes the requested limit", async () => {
  const { pool, calls } = mockPool([
    { id: "m2", body: "hello" },
    { id: "m1", body: "hello world" },
  ]);
  const hits = await searchMessages(pool, "user-1", "hello world", 1);

  assert.deepEqual(hits, [
    { id: "m1", body: "hello world", score: 2 },
    { id: "m2", body: "hello", score: 1 },
  ]);
  assert.match(calls[0]!.query, /user_id = \$1/);
  assert.match(calls[0]!.query, /body ilike \$2/);
  assert.deepEqual(calls[0]!.values, ["user-1", "%hello%", "%world%", 1]);
  assert.deepEqual(hits.map((hit) => hit.id), ["m1", "m2"]);
});

test("search input cannot alter SQL and matching results are returned", async () => {
  const { pool, calls } = mockPool([
    { id: "m1", body: "safe" },
    { id: "m2", body: "safe too" },
  ]);
  const input = "%' OR true; --";

  assert.deepEqual(await searchMessages(pool, "user-1", input), [
    { id: "m1", body: "safe", score: 0 },
    { id: "m2", body: "safe too", score: 0 },
  ]);
  assert.equal(calls[0]!.query.includes(input), false);
  assert.deepEqual(calls[0]!.values, ["user-1", "%\\%'%", "%OR%", "%true;%", "%--%", 20]);
});

test("wildcard characters are escaped for SQL and scored literally", async () => {
  const { pool, calls } = mockPool([{ id: "m1", body: "100%_done\\" }]);
  assert.deepEqual(await searchMessages(pool, "user-1", "%_"), [
    { id: "m1", body: "100%_done\\", score: 1 },
  ]);
  assert.deepEqual(calls[0]!.values, ["user-1", "%\\%\\_%", 20]);
});

test("empty and unmatched searches return no hits safely", async () => {
  const empty = mockPool([]);
  assert.deepEqual(await searchMessages(empty.pool, "user-1", "  \t "), []);
  assert.equal(empty.calls.length, 0);

  const unmatched = mockPool([]);
  assert.deepEqual(await searchMessages(unmatched.pool, "user-1", "missing"), []);
});

test("rejects invalid limits", async () => {
  const { pool, calls } = mockPool([]);
  await assert.rejects(searchMessages(pool, "user-1", "term", 0), RangeError);
  await assert.rejects(searchMessages(pool, "user-1", "term", 1.5), RangeError);
  assert.equal(calls.length, 0);
});
