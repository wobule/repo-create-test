import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

// Helper: find or create direct room between me and otherId
export function findOrCreateDirectRoom(meId: number, otherId: number): number {
  const row = db
    .prepare(
      `SELECT r.id FROM rooms r
       JOIN room_members m1 ON m1.room_id = r.id AND m1.user_id = ?
       JOIN room_members m2 ON m2.room_id = r.id AND m2.user_id = ?
       WHERE r.type = 'direct'
       LIMIT 1`
    )
    .get(meId, otherId) as { id: number } | undefined;
  if (row) return row.id;

  const now = Date.now();
  const result = db
    .prepare('INSERT INTO rooms (type, name, owner_id, created_at) VALUES (?,?,?,?)')
    .run('direct', null, meId, now);
  const roomId = Number(result.lastInsertRowid);
  const insert = db.prepare(
    'INSERT INTO room_members (room_id, user_id, joined_at) VALUES (?,?,?)'
  );
  insert.run(roomId, meId, now);
  insert.run(roomId, otherId, now);
  return roomId;
}

router.post('/direct/:userId', (req, res) => {
  const me = req.user!.userId;
  const other = Number(req.params.userId);
  if (!Number.isInteger(other) || other === me) {
    return res.status(400).json({ error: 'invalid user' });
  }
  const friend = db.prepare('SELECT id FROM users WHERE id = ?').get(other);
  if (!friend) return res.status(404).json({ error: 'user not found' });

  const roomId = findOrCreateDirectRoom(me, other);
  res.json({ roomId });
});

// List rooms (direct + group) the user belongs to, with last message
router.get('/', (req, res) => {
  const me = req.user!.userId;
  const rooms = db
    .prepare(
      `
      SELECT
        r.id, r.type, r.name, r.avatar_url AS avatarUrl, r.owner_id AS ownerId
      FROM rooms r
      JOIN room_members m ON m.room_id = r.id
      WHERE m.user_id = ?
      `
    )
    .all(me) as Array<{
      id: number;
      type: 'direct' | 'group';
      name: string | null;
      avatarUrl: string | null;
      ownerId: number | null;
    }>;

  const result = rooms.map((r) => {
    const last = db
      .prepare(
        `SELECT type, content, created_at AS createdAt, sender_id AS senderId
         FROM messages WHERE room_id = ? ORDER BY created_at DESC LIMIT 1`
      )
      .get(r.id) as
      | { type: string; content: string; createdAt: number; senderId: number }
      | undefined;

    let displayName = r.name;
    let displayAvatar = r.avatarUrl;
    let peerId: number | null = null;
    if (r.type === 'direct') {
      const peer = db
        .prepare(
          `SELECT u.id, u.display_name AS displayName, u.avatar_url AS avatarUrl
           FROM room_members m JOIN users u ON u.id = m.user_id
           WHERE m.room_id = ? AND m.user_id != ?`
        )
        .get(r.id, me) as
        | { id: number; displayName: string; avatarUrl: string | null }
        | undefined;
      if (peer) {
        displayName = peer.displayName;
        displayAvatar = peer.avatarUrl;
        peerId = peer.id;
      }
    }
    return { ...r, displayName, avatarUrl: displayAvatar, peerId, lastMessage: last ?? null };
  });

  // Sort by last message time desc, then id desc
  result.sort((a, b) => {
    const ta = a.lastMessage?.createdAt ?? 0;
    const tb = b.lastMessage?.createdAt ?? 0;
    return tb - ta || b.id - a.id;
  });

  res.json(result);
});

// Members of a room
router.get('/:roomId/members', (req, res) => {
  const me = req.user!.userId;
  const roomId = Number(req.params.roomId);
  const member = db
    .prepare('SELECT 1 FROM room_members WHERE room_id = ? AND user_id = ?')
    .get(roomId, me);
  if (!member) return res.status(403).json({ error: 'not a member' });

  const rows = db
    .prepare(
      `SELECT u.id, u.username, u.display_name AS displayName, u.avatar_url AS avatarUrl
       FROM room_members m JOIN users u ON u.id = m.user_id
       WHERE m.room_id = ?`
    )
    .all(roomId);
  res.json(rows);
});

export default router;
