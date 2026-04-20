import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

router.get('/:roomId/messages', (req, res) => {
  const me = req.user!.userId;
  const roomId = Number(req.params.roomId);
  const before = req.query.before ? Number(req.query.before) : Date.now() + 1;
  const limit = Math.min(Number(req.query.limit ?? 50), 200);

  const member = db
    .prepare('SELECT 1 FROM room_members WHERE room_id = ? AND user_id = ?')
    .get(roomId, me);
  if (!member) return res.status(403).json({ error: 'not a member' });

  const rows = db
    .prepare(
      `SELECT id, room_id AS roomId, sender_id AS senderId, type, content, created_at AS createdAt
       FROM messages
       WHERE room_id = ? AND created_at < ?
       ORDER BY created_at DESC
       LIMIT ?`
    )
    .all(roomId, before, limit) as Array<{
      id: number;
      roomId: number;
      senderId: number;
      type: string;
      content: string;
      createdAt: number;
    }>;

  res.json(rows.reverse());
});

export default router;
