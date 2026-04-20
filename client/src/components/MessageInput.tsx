import { useRef, useState } from 'react';
import { getSocket } from '../socket';
import { api, getToken } from '../api';
import StickerPicker from './StickerPicker';

interface Props {
  roomId: number;
}

export default function MessageInput({ roomId }: Props) {
  const [text, setText] = useState('');
  const [showStickers, setShowStickers] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function send(type: 'text' | 'image' | 'sticker', content: string) {
    if (!content) return;
    getSocket().emit('message:send', { roomId, type, content });
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    send('text', trimmed);
    setText('');
  }

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: fd,
        headers: { Authorization: `Bearer ${getToken() ?? ''}` },
      });
      if (!res.ok) throw new Error(await res.text());
      const data = (await res.json()) as { url: string };
      send('image', data.url);
    } catch (err) {
      alert('上傳失敗:' + (err instanceof Error ? err.message : 'unknown'));
    } finally {
      setUploading(false);
    }
    void api;
  }

  return (
    <div className="relative border-t bg-white">
      {showStickers && (
        <StickerPicker
          onClose={() => setShowStickers(false)}
          onPick={(url) => send('sticker', url)}
        />
      )}
      <form onSubmit={onSubmit} className="flex items-center gap-2 p-2">
        <button
          type="button"
          onClick={() => setShowStickers((v) => !v)}
          className="p-2 text-xl hover:bg-slate-100 rounded"
          title="貼圖"
        >
          😀
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="p-2 text-xl hover:bg-slate-100 rounded disabled:opacity-50"
          title="圖片"
        >
          🖼️
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onFileChange}
        />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="輸入訊息…"
          className="flex-1 border rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-line-green"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="px-4 py-2 bg-line-green text-white rounded-full font-semibold disabled:opacity-40"
        >
          送出
        </button>
      </form>
    </div>
  );
}
