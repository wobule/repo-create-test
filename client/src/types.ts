export interface User {
  id: number;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

export type MessageType = 'text' | 'image' | 'sticker';

export interface Message {
  id: number;
  roomId: number;
  senderId: number;
  type: MessageType;
  content: string;
  createdAt: number;
}

export interface Room {
  id: number;
  type: 'direct' | 'group';
  displayName: string | null;
  avatarUrl: string | null;
  peerId: number | null;
  ownerId: number | null;
  lastMessage: { type: string; content: string; createdAt: number; senderId: number } | null;
}

export interface Friend {
  id: number;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}
