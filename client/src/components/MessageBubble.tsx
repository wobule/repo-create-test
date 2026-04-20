import type { Message } from '../types';

interface Props {
  message: Message;
  mine: boolean;
  senderName?: string;
  senderAvatarUrl?: string | null;
  showSender: boolean;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export default function MessageBubble({ message, mine, senderName, showSender }: Props) {
  const { type, content, createdAt } = message;

  const timeEl = (
    <div className={`text-[10px] text-slate-400 ${mine ? 'mr-1' : 'ml-1'} self-end`}>
      {formatTime(createdAt)}
    </div>
  );

  let body: React.ReactNode;
  if (type === 'text') {
    body = (
      <div
        className={`max-w-[70%] px-3 py-2 rounded-2xl whitespace-pre-wrap break-words ${
          mine ? 'bg-line-bubble rounded-br-sm' : 'bg-white rounded-bl-sm shadow-sm'
        }`}
      >
        {content}
      </div>
    );
  } else if (type === 'image') {
    body = (
      <a href={content} target="_blank" rel="noreferrer" className="max-w-[60%]">
        <img
          src={content}
          alt="image"
          className="rounded-xl shadow-sm max-h-64 object-cover"
        />
      </a>
    );
  } else {
    body = <img src={content} alt="sticker" className="w-28 h-28 object-contain" />;
  }

  return (
    <div className={`flex gap-2 ${mine ? 'justify-end' : 'justify-start'}`}>
      {mine && timeEl}
      <div className="flex flex-col">
        {!mine && showSender && senderName && (
          <div className="text-xs text-slate-600 mb-0.5 ml-2">{senderName}</div>
        )}
        {body}
      </div>
      {!mine && timeEl}
    </div>
  );
}
