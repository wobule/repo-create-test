import { useState } from 'react';
import { useChatStore } from '../store/chatStore';
import Avatar from './Avatar';

interface Props {
  onClose: () => void;
}

export default function CreateGroupModal({ onClose }: Props) {
  const { friends, createGroup, setCurrentRoom } = useChatStore();
  const [name, setName] = useState('');
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function toggle(id: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function onSubmit() {
    if (!name.trim()) {
      setError('請輸入群組名稱');
      return;
    }
    if (selected.size === 0) {
      setError('請至少選 1 位好友');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const roomId = await createGroup(name.trim(), Array.from(selected));
      setCurrentRoom(roomId);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '建立失敗');
    } finally {
      setSubmitting(false);
    }
  }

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
          <div className="font-semibold text-lg">建立群組</div>
          <button onClick={onClose} className="text-slate-400">
            ✕
          </button>
        </div>

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="群組名稱"
          className="w-full border rounded-lg px-3 py-2 mb-3 focus:outline-none focus:ring-2 focus:ring-line-green"
        />

        <div className="text-sm text-slate-600 mb-1">選擇成員 ({selected.size})</div>
        <div className="max-h-60 overflow-y-auto border rounded-lg divide-y">
          {friends.length === 0 ? (
            <div className="text-sm text-slate-400 text-center py-6">
              還沒有好友可加入,先去加好友吧。
            </div>
          ) : (
            friends.map((f) => (
              <label
                key={f.id}
                className="flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-slate-50"
              >
                <input
                  type="checkbox"
                  checked={selected.has(f.id)}
                  onChange={() => toggle(f.id)}
                />
                <Avatar name={f.displayName} url={f.avatarUrl} size={36} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{f.displayName}</div>
                  <div className="text-xs text-slate-500 truncate">@{f.username}</div>
                </div>
              </label>
            ))
          )}
        </div>

        {error && <div className="text-sm text-red-500 mt-2">{error}</div>}

        <div className="flex gap-2 justify-end mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-600 rounded-lg hover:bg-slate-100"
          >
            取消
          </button>
          <button
            onClick={onSubmit}
            disabled={submitting}
            className="px-4 py-2 bg-line-green text-white rounded-lg font-semibold hover:opacity-90 disabled:opacity-50"
          >
            建立
          </button>
        </div>
      </div>
    </div>
  );
}
