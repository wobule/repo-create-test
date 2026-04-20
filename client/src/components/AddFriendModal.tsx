import { useEffect, useState } from 'react';
import { api } from '../api';
import { useChatStore } from '../store/chatStore';
import Avatar from './Avatar';
import type { Friend } from '../types';

interface Props {
  onClose: () => void;
}

export default function AddFriendModal({ onClose }: Props) {
  const { addFriendByUsername, friends } = useChatStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Friend[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults([]);
      return;
    }
    const t = setTimeout(() => {
      api<Friend[]>(`/api/friends/search?q=${encodeURIComponent(q)}`)
        .then(setResults)
        .catch(() => setResults([]));
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  async function onAdd(username: string) {
    setError(null);
    try {
      await addFriendByUsername(username);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '加好友失敗');
    }
  }

  const friendIds = new Set(friends.map((f) => f.id));

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-20"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-md p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="font-semibold text-lg">加好友</div>
          <button onClick={onClose} className="text-slate-400">
            ✕
          </button>
        </div>

        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜尋帳號或顯示名稱…"
          className="w-full border rounded-lg px-3 py-2 mb-3 focus:outline-none focus:ring-2 focus:ring-line-green"
        />

        {error && <div className="text-sm text-red-500 mb-2">{error}</div>}

        <div className="max-h-72 overflow-y-auto">
          {results.length === 0 ? (
            <div className="text-sm text-slate-400 text-center py-6">
              {query ? '找不到符合的使用者' : '輸入關鍵字搜尋'}
            </div>
          ) : (
            results.map((u) => (
              <div
                key={u.id}
                className="flex items-center gap-3 py-2 px-2 hover:bg-slate-50 rounded"
              >
                <Avatar name={u.displayName} url={u.avatarUrl} size={40} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{u.displayName}</div>
                  <div className="text-xs text-slate-500 truncate">@{u.username}</div>
                </div>
                {friendIds.has(u.id) ? (
                  <span className="text-xs text-slate-400">已是好友</span>
                ) : (
                  <button
                    onClick={() => onAdd(u.username)}
                    className="text-sm px-3 py-1 bg-line-green text-white rounded-full hover:opacity-90"
                  >
                    加入
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
