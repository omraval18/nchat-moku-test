import type { Pool } from "pg";

export type SearchHit = { id: string; body: string; score: number };

/** Finds messages that contain every word, with a score for each matched word. */
export async function searchMessages(
  pool: Pool,
  userId: string,
  text: string,
  limit = 20,
): Promise<SearchHit[]> {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError("limit must be a positive integer");
  }
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const values: unknown[] = [userId];
  const where = words
    .map((word) => {
      const escapedWord = word.replace(/[\\%_]/g, "\\$&");
      values.push(`%${escapedWord}%`);
      return `body ilike $${values.length} escape E'\\\\'`;
    })
    .join(" and ");
  values.push(limit);
  const { rows } = await pool.query(
    `select id, body from messages where user_id = $1 and ${where} limit $${values.length}`,
    values,
  );
  return rows
    .map((row) => ({
      id: row.id,
      body: row.body,
      score: words.reduce(
        (score, word) => score + (row.body.toLowerCase().includes(word.toLowerCase()) ? 1 : 0),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}
