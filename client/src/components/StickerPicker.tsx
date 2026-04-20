const STICKERS = [
  '/stickers/1.svg',
  '/stickers/2.svg',
  '/stickers/3.svg',
  '/stickers/4.svg',
  '/stickers/5.svg',
  '/stickers/6.svg',
  '/stickers/7.svg',
  '/stickers/8.svg',
];

interface Props {
  onPick: (url: string) => void;
  onClose: () => void;
}

export default function StickerPicker({ onPick, onClose }: Props) {
  return (
    <div className="absolute bottom-16 left-2 right-2 max-w-md mx-auto bg-white shadow-lg border rounded-xl p-3 z-10">
      <div className="flex items-center justify-between mb-2">
        <div className="font-medium text-sm">貼圖</div>
        <button onClick={onClose} className="text-slate-400 text-sm">
          ✕
        </button>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {STICKERS.map((url) => (
          <button
            key={url}
            onClick={() => {
              onPick(url);
              onClose();
            }}
            className="p-2 hover:bg-slate-100 rounded"
          >
            <img src={url} alt="sticker" className="w-16 h-16 object-contain" />
          </button>
        ))}
      </div>
    </div>
  );
}
