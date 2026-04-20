import express from 'express';
import http from 'node:http';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import authRoutes from './routes/auth.js';
import friendsRoutes from './routes/friends.js';
import roomsRoutes from './routes/rooms.js';
import groupsRoutes from './routes/groups.js';
import messagesRoutes from './routes/messages.js';
import uploadsRoutes from './routes/uploads.js';
import { createSocketServer } from './socket.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/friends', friendsRoutes);
app.use('/api/rooms', roomsRoutes);
app.use('/api/rooms', messagesRoutes);
app.use('/api/groups', groupsRoutes);
app.use('/api/upload', uploadsRoutes);

app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.get('/api/health', (_req, res) => res.json({ ok: true }));

const httpServer = http.createServer(app);
createSocketServer(httpServer);

const PORT = Number(process.env.PORT ?? 4000);
httpServer.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`);
});
