import { useMemo, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import Avatar from './Avatar';
import AddFriendModal from './AddFriendModal';
import CreateGroupModal from './CreateGroupModal';

function formatTime(ts: number): string {
  const d = new Date(ts);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) {
    return d.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function previewContent(type: string, content: string): string {
  if (type === 'image') return '[圖片]';
  if (type === 'sticker') return '[貼圖]';
  return content;
}

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const { rooms, friends, currentRoomId, onlineUserIds, setCurrentRoom, openDirectWith } =
    useChatStore();
  const [tab, setTab] = useState<'chats' | 'friends'>('chats');
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  const sortedRooms = useMemo(() => rooms, [rooms]);

  return (
    <aside className="w-full bg-white border-r flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b flex items-center gap-3">
        <Avatar name={user?.displayName ?? '?'} url={user?.avatarUrl} size={44} />
        <div className="flex-1 min-w-0">
          <div className="font-semibold truncate">{user?.displayName}</div>
          <div className="text-xs text-slate-500 truncate">@{user?.username}</div>
        </div>
        <button
          onClick={logout}
          className="text-xs text-slate-500 hover:text-red-500"
          title="登出"
        >
          登出
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b text-sm">
        <button
          onClick={() => setTab('chats')}
          className={`flex-1 py-2 font-medium ${
            tab === 'chats' ? 'text-line-green border-b-2 border-line-green' : 'text-slate-500'
          }`}
        >
          聊天
        </button>
        <button
          onClick={() => setTab('friends')}
          className={`flex-1 py-2 font-medium ${
            tab === 'friends' ? 'text-line-green border-b-2 border-line-green' : 'text-slate-500'
          }`}
        >
          好友 ({friends.length})
        </button>
      </div>

      {/* Action bar */}
      <div className="flex gap-2 p-2 border-b">
        <button
          onClick={() => setShowAddFriend(true)}
          className="flex-1 text-sm py-1.5 bg-slate-100 hover:bg-slate-200 rounded"
        >
          + 加好友
        </button>
        <button
          onClick={() => setShowCreateGroup(true)}
          className="flex-1 text-sm py-1.5 bg-slate-100 hover:bg-slate-200 rounded"
        >
          + 建立群組
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {tab === 'chats' &&
          (sortedRooms.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-400">
              尚無聊天。從「好友」分頁開始新對話,或建立群組。
            </div>
          ) : (
            sortedRooms.map((r) => {
              const active = r.id === currentRoomId;
              const online = r.peerId ? onlineUserIds.has(r.peerId) : undefined;
              return (
                <button
                  key={r.id}
                  onClick={() => setCurrentRoom(r.id)}
                  className={`w-full px-3 py-3 flex items-center gap-3 hover:bg-slate-50 text-left ${
                    active ? 'bg-slate-100' : ''
                  }`}
                >
                  <Avatar
                    name={r.displayName ?? '?'}
                    url={r.avatarUrl}
                    size={44}
                    online={r.type === 'direct' ? online : undefined}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="font-medium truncate">
                        {r.type === 'group' ? '👥 ' : ''}
                        {r.displayName ?? '未命名'}
                      </div>
                      {r.lastMessage && (
                        <div className="text-xs text-slate-400 ml-2 shrink-0">
                          {formatTime(r.lastMessage.createdAt)}
                        </div>
                      )}
                    </div>
                    <div className="text-sm text-slate-500 truncate">
                      {r.lastMessage
                        ? previewContent(r.lastMessage.type, r.lastMessage.content)
                        : '尚無訊息'}
                    </div>
                  </div>
                </button>
              );
            })
          ))}

        {tab === 'friends' &&
          (friends.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-400">
              尚無好友,點上方「+ 加好友」開始。
            </div>
          ) : (
            friends.map((f) => {
              const online = onlineUserIds.has(f.id);
              return (
                <button
                  key={f.id}
                  onClick={async () => {
                    const roomId = await openDirectWith(f.id);
                    setCurrentRoom(roomId);
                    setTab('chats');
                  }}
                  className="w-full px-3 py-3 flex items-center gap-3 hover:bg-slate-50 text-left"
                >
                  <Avatar name={f.displayName} url={f.avatarUrl} size={40} online={online} />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{f.displayName}</div>
                    <div className="text-xs text-slate-500 truncate">@{f.username}</div>
                  </div>
                </button>
              );
            })
          ))}
      </div>

      {showAddFriend && <AddFriendModal onClose={() => setShowAddFriend(false)} />}
      {showCreateGroup && <CreateGroupModal onClose={() => setShowCreateGroup(false)} />}
    </aside>
  );
}
