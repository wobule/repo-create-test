import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

router.post('/', (req, res) => {
  const me = req.user!.userId;
  const { name, memberIds } = req.body ?? {};
  if (!name || !Array.isArray(memberIds)) {
    return res.status(400).json({ error: 'name and memberIds required' });
  }
  const uniqueIds = Array.from(new Set([me, ...memberIds.map(Number).filter(Number.isInteger)]));
  if (uniqueIds.length < 2) return res.status(400).json({ error: 'at least 2 members' });

  const now = Date.now();
  const result = db
    .prepare('INSERT INTO rooms (type, name, owner_id, created_at) VALUES (?,?,?,?)')
    .run('group', String(name).slice(0, 60), me, now);
  const roomId = Number(result.lastInsertRowid);

  const insert = db.prepare(
    'INSERT OR IGNORE INTO room_members (room_id, user_id, joined_at) VALUES (?,?,?)'
  );
  const tx = db.transaction((ids: number[]) => {
    for (const uid of ids) insert.run(roomId, uid, now);
  });
  tx(uniqueIds);

  res.json({ roomId, name, memberIds: uniqueIds });
});

export default router;
