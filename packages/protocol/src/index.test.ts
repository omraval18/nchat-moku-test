import assert from "node:assert/strict";
import { test } from "node:test";
import { directConversationId } from "./index.js";

test("direct conversation IDs use locale-aware ordering", () => {
  const first = "ä";
  const second = "z";
  const expected = [first, second].sort((a, b) => a.localeCompare(b, "en")).join(":");
  assert.equal(directConversationId(first, second), expected);
  assert.equal(directConversationId(second, first), expected);
});

test("direct conversation IDs distinguish locale-equivalent Unicode IDs consistently", () => {
  const composed = "\u00e9";
  const decomposed = "e\u0301";
  assert.equal(directConversationId(composed, decomposed), directConversationId(decomposed, composed));
});
