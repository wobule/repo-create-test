import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db, type UserRow } from '../db.js';
import { requireAuth, signToken } from '../auth.js';

const router = Router();

router.post('/register', async (req, res) => {
  const { username, password, displayName } = req.body ?? {};
  if (!username || !password || !displayName) {
    return res.status(400).json({ error: 'username, password, displayName required' });
  }
  if (String(username).length < 3 || String(password).length < 4) {
    return res.status(400).json({ error: 'username >=3, password >=4 chars' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) return res.status(409).json({ error: 'username taken' });

  const hash = await bcrypt.hash(String(password), 10);
  const result = db
    .prepare(
      'INSERT INTO users (username, password_hash, display_name, created_at) VALUES (?,?,?,?)'
    )
    .run(username, hash, displayName, Date.now());
  const userId = Number(result.lastInsertRowid);

  const token = signToken({ userId, username });
  res.json({ token, user: { id: userId, username, displayName, avatarUrl: null } });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body ?? {};
  if (!username || !password) return res.status(400).json({ error: 'username, password required' });

  const row = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as
    | UserRow
    | undefined;
  if (!row) return res.status(401).json({ error: 'invalid credentials' });

  const ok = await bcrypt.compare(String(password), row.password_hash);
  if (!ok) return res.status(401).json({ error: 'invalid credentials' });

  const token = signToken({ userId: row.id, username: row.username });
  res.json({
    token,
    user: {
      id: row.id,
      username: row.username,
      displayName: row.display_name,
      avatarUrl: row.avatar_url,
    },
  });
});

router.get('/me', requireAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.userId) as
    | UserRow
    | undefined;
  if (!row) return res.status(404).json({ error: 'not found' });
  res.json({
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
  });
});

export default router;
