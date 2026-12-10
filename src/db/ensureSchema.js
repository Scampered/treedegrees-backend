// src/db/ensureSchema.js
// Adds columns the code uses that no migration creates. Runs on every start;
// IF NOT EXISTS makes it a no-op once the columns are there.
import pool from './pool.js';

const STATEMENTS = [
  // Per-friendship streak savers and streak recovery (letters.js, utils/letters.js)
  `ALTER TABLE letter_streaks ADD COLUMN IF NOT EXISTS streak_savers INT DEFAULT 3`,
  `ALTER TABLE letter_streaks ADD COLUMN IF NOT EXISTS broken_at TIMESTAMPTZ`,
  `ALTER TABLE letter_streaks ADD COLUMN IF NOT EXISTS broken_streak_days INT DEFAULT 0`,
  // Read by GET /api/auth/me on every page load; written by the theme shop
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS owned_themes TEXT[] DEFAULT '{}'`,
  // POST /api/users/award-streak-saver
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS streak_savers INT DEFAULT 0`,
];

export async function ensureSchema() {
  for (const sql of STATEMENTS) {
    try {
      await pool.query(sql);
    } catch (err) {
      console.error('[schema]', err.message, '—', sql);
    }
  }
  console.log('✅ Schema check done');
}
