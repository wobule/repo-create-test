import { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import { api } from '../api';
import Avatar from './Avatar';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import type { User } from '../types';

export default function ChatWindow() {
  const { user } = useAuthStore();
  const { rooms, currentRoomId, messagesByRoom, onlineUserIds, loadMessages, setCurrentRoom } =
    useChatStore();
  const room = rooms.find((r) => r.id === currentRoomId) ?? null;
  const messages = currentRoomId ? messagesByRoom[currentRoomId] ?? [] : [];
  const [members, setMembers] = useState<User[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentRoomId) {
      loadMessages(currentRoomId);
      api<User[]>(`/api/rooms/${currentRoomId}/members`).then(setMembers).catch(() => setMembers([]));
    }
  }, [currentRoomId, loadMessages]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages.length, currentRoomId]);

  if (!room) {
    return (
      <section className="flex-1 flex items-center justify-center bg-line-wall text-white/90">
        <div className="text-center">
          <div className="text-3xl font-bold mb-2">LineChat</div>
          <div className="text-sm">從左側選擇一位好友或群組開始聊天</div>
        </div>
      </section>
    );
  }

  const peerOnline = room.peerId ? onlineUserIds.has(room.peerId) : undefined;
  const memberMap = new Map(members.map((m) => [m.id, m]));

  return (
    <section className="flex-1 flex flex-col h-full bg-line-wall">
      {/* Header */}
      <div className="bg-white border-b px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => setCurrentRoom(null)}
          className="md:hidden text-slate-500 text-2xl leading-none px-1"
          aria-label="Back"
        >
          ‹
        </button>
        <Avatar
          name={room.displayName ?? '?'}
          url={room.avatarUrl}
          size={40}
          online={room.type === 'direct' ? peerOnline : undefined}
        />
        <div className="flex-1 min-w-0">
          <div className="font-semibold truncate">
            {room.type === 'group' ? '👥 ' : ''}
            {room.displayName ?? '未命名'}
          </div>
          <div className="text-xs text-slate-500 truncate">
            {room.type === 'group'
              ? `${members.length} 位成員`
              : peerOnline
                ? '線上'
                : '離線'}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {messages.length === 0 ? (
          <div className="text-center text-white/80 text-sm mt-8">還沒有訊息,打聲招呼吧 👋</div>
        ) : (
          messages.map((m, idx) => {
            const mine = m.senderId === user?.id;
            const prev = messages[idx - 1];
            const showSender =
              room.type === 'group' && !mine && (!prev || prev.senderId !== m.senderId);
            const sender = memberMap.get(m.senderId);
            return (
              <MessageBubble
                key={m.id}
                message={m}
                mine={mine}
                showSender={showSender}
                senderName={sender?.displayName}
                senderAvatarUrl={sender?.avatarUrl}
              />
            );
          })
        )}
      </div>

      {/* Input */}
      <MessageInput roomId={room.id} />
    </section>
  );
}
