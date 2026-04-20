import type { Server as HttpServer } from 'node:http';
import { Server as IOServer } from 'socket.io';
import { db } from './db.js';
import { verifyToken } from './auth.js';

const onlineUsers = new Map<number, Set<string>>(); // userId -> set of socket ids

export function createSocketServer(httpServer: HttpServer) {
  const io = new IOServer(httpServer, {
    cors: { origin: true, credentials: true },
  });

  io.use((socket, next) => {
    const token =
      (socket.handshake.auth?.token as string | undefined) ??
      (socket.handshake.headers.authorization?.replace(/^Bearer\s+/, '') as string | undefined);
    if (!token) return next(new Error('no token'));
    const payload = verifyToken(token);
    if (!payload) return next(new Error('bad token'));
    socket.data.user = payload;
    next();
  });

  io.on('connection', (socket) => {
    const me = socket.data.user.userId as number;

    // Mark online
    if (!onlineUsers.has(me)) onlineUsers.set(me, new Set());
    onlineUsers.get(me)!.add(socket.id);

    // Join all rooms this user belongs to
    const rooms = db
      .prepare('SELECT room_id AS roomId FROM room_members WHERE user_id = ?')
      .all(me) as { roomId: number }[];
    for (const { roomId } of rooms) socket.join(`room:${roomId}`);
    socket.join(`user:${me}`);

    // Broadcast presence to friends
    broadcastPresence(io, me, true);

    socket.on('room:join', (roomId: number) => {
      const ok = db
        .prepare('SELECT 1 FROM room_members WHERE room_id = ? AND user_id = ?')
        .get(Number(roomId), me);
      if (ok) socket.join(`room:${roomId}`);
    });

    socket.on(
      'message:send',
      (
        payload: { roomId: number; type: 'text' | 'image' | 'sticker'; content: string },
        ack?: (resp: { ok: boolean; error?: string; message?: unknown }) => void
      ) => {
        try {
          const roomId = Number(payload?.roomId);
          const type = payload?.type;
          const content = String(payload?.content ?? '').slice(0, 4000);
          if (!roomId || !['text', 'image', 'sticker'].includes(type) || !content) {
            ack?.({ ok: false, error: 'invalid payload' });
            return;
          }
          const member = db
            .prepare('SELECT 1 FROM room_members WHERE room_id = ? AND user_id = ?')
            .get(roomId, me);
          if (!member) {
            ack?.({ ok: false, error: 'not a member' });
            return;
          }

          const now = Date.now();
          const result = db
            .prepare(
              'INSERT INTO messages (room_id, sender_id, type, content, created_at) VALUES (?,?,?,?,?)'
            )
            .run(roomId, me, type, content, now);

          const message = {
            id: Number(result.lastInsertRowid),
            roomId,
            senderId: me,
            type,
            content,
            createdAt: now,
          };
          io.to(`room:${roomId}`).emit('message:new', message);
          ack?.({ ok: true, message });
        } catch (err) {
          console.error('message:send error', err);
          ack?.({ ok: false, error: 'server error' });
        }
      }
    );

    socket.on('typing:start', (roomId: number) => {
      socket.to(`room:${roomId}`).emit('typing', { roomId, userId: me, typing: true });
    });
    socket.on('typing:stop', (roomId: number) => {
      socket.to(`room:${roomId}`).emit('typing', { roomId, userId: me, typing: false });
    });

    socket.on('disconnect', () => {
      const set = onlineUsers.get(me);
      if (set) {
        set.delete(socket.id);
        if (set.size === 0) {
          onlineUsers.delete(me);
          broadcastPresence(io, me, false);
        }
      }
    });
  });

  return io;
}

function broadcastPresence(io: IOServer, userId: number, online: boolean) {
  // Notify rooms user is in (so members get presence update)
  const rooms = db
    .prepare('SELECT room_id AS roomId FROM room_members WHERE user_id = ?')
    .all(userId) as { roomId: number }[];
  for (const { roomId } of rooms) {
    io.to(`room:${roomId}`).emit('presence', { userId, online });
  }
}

export function isOnline(userId: number): boolean {
  return onlineUsers.has(userId);
}
