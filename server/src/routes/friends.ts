import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

// Friend list for current user, with last message preview via their direct room
router.get('/', (req, res) => {
  const me = req.user!.userId;
  const rows = db
    .prepare(
      `
      SELECT
        u.id, u.username, u.display_name AS displayName, u.avatar_url AS avatarUrl
      FROM friendships f
      JOIN users u ON u.id = CASE WHEN f.user_a_id = ? THEN f.user_b_id ELSE f.user_a_id END
      WHERE f.user_a_id = ? OR f.user_b_id = ?
      ORDER BY u.display_name COLLATE NOCASE
      `
    )
    .all(me, me, me);
  res.json(rows);
});

router.post('/', (req, res) => {
  const me = req.user!.userId;
  const { username } = req.body ?? {};
  if (!username) return res.status(400).json({ error: 'username required' });

  const other = db.prepare('SELECT id FROM users WHERE username = ?').get(username) as
    | { id: number }
    | undefined;
  if (!other) return res.status(404).json({ error: 'user not found' });
  if (other.id === me) return res.status(400).json({ error: 'cannot add yourself' });

  const [a, b] = me < other.id ? [me, other.id] : [other.id, me];
  const exists = db
    .prepare('SELECT 1 FROM friendships WHERE user_a_id = ? AND user_b_id = ?')
    .get(a, b);
  if (exists) return res.status(409).json({ error: 'already friends' });

  db.prepare(
    'INSERT INTO friendships (user_a_id, user_b_id, created_at) VALUES (?,?,?)'
  ).run(a, b, Date.now());

  res.json({ ok: true, friendId: other.id });
});

router.get('/search', (req, res) => {
  const q = String(req.query.q ?? '').trim();
  const me = req.user!.userId;
  if (!q) return res.json([]);
  const rows = db
    .prepare(
      `SELECT id, username, display_name AS displayName, avatar_url AS avatarUrl
       FROM users
       WHERE id != ? AND (username LIKE ? OR display_name LIKE ?)
       LIMIT 20`
    )
    .all(me, `%${q}%`, `%${q}%`);
  res.json(rows);
});

export default router;
