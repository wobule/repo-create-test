import { create } from 'zustand';
import type { Friend, Message, Room } from '../types';
import { api } from '../api';

interface ChatState {
  rooms: Room[];
  friends: Friend[];
  currentRoomId: number | null;
  messagesByRoom: Record<number, Message[]>;
  onlineUserIds: Set<number>;

  loadRooms: () => Promise<void>;
  loadFriends: () => Promise<void>;
  setCurrentRoom: (roomId: number | null) => void;
  loadMessages: (roomId: number) => Promise<void>;
  appendMessage: (message: Message) => void;
  setOnline: (userId: number, online: boolean) => void;
  addFriendByUsername: (username: string) => Promise<void>;
  openDirectWith: (userId: number) => Promise<number>;
  createGroup: (name: string, memberIds: number[]) => Promise<number>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  rooms: [],
  friends: [],
  currentRoomId: null,
  messagesByRoom: {},
  onlineUserIds: new Set(),

  async loadRooms() {
    const rooms = await api<Room[]>('/api/rooms');
    set({ rooms });
  },

  async loadFriends() {
    const friends = await api<Friend[]>('/api/friends');
    set({ friends });
  },

  setCurrentRoom(roomId) {
    set({ currentRoomId: roomId });
  },

  async loadMessages(roomId) {
    const messages = await api<Message[]>(`/api/rooms/${roomId}/messages`);
    set((s) => ({ messagesByRoom: { ...s.messagesByRoom, [roomId]: messages } }));
  },

  appendMessage(message) {
    set((s) => {
      const existing = s.messagesByRoom[message.roomId] ?? [];
      if (existing.some((m) => m.id === message.id)) return s;
      return {
        messagesByRoom: {
          ...s.messagesByRoom,
          [message.roomId]: [...existing, message],
        },
      };
    });
    // Bump room preview
    set((s) => {
      const rooms = s.rooms.map((r) =>
        r.id === message.roomId
          ? {
              ...r,
              lastMessage: {
                type: message.type,
                content: message.content,
                createdAt: message.createdAt,
                senderId: message.senderId,
              },
            }
          : r
      );
      rooms.sort((a, b) => {
        const ta = a.lastMessage?.createdAt ?? 0;
        const tb = b.lastMessage?.createdAt ?? 0;
        return tb - ta || b.id - a.id;
      });
      return { rooms };
    });
  },

  setOnline(userId, online) {
    set((s) => {
      const next = new Set(s.onlineUserIds);
      if (online) next.add(userId);
      else next.delete(userId);
      return { onlineUserIds: next };
    });
  },

  async addFriendByUsername(username) {
    await api('/api/friends', {
      method: 'POST',
      body: JSON.stringify({ username }),
    });
    await get().loadFriends();
  },

  async openDirectWith(userId) {
    const { roomId } = await api<{ roomId: number }>(`/api/rooms/direct/${userId}`, {
      method: 'POST',
    });
    await get().loadRooms();
    return roomId;
  },

  async createGroup(name, memberIds) {
    const { roomId } = await api<{ roomId: number; name: string; memberIds: number[] }>(
      '/api/groups',
      {
        method: 'POST',
        body: JSON.stringify({ name, memberIds }),
      }
    );
    await get().loadRooms();
    return roomId;
  },
}));
