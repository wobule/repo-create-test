interface AvatarProps {
  name: string;
  url?: string | null;
  size?: number;
  online?: boolean;
}

export default function Avatar({ name, url, size = 40, online }: AvatarProps) {
  const initial = (name ?? '?').trim().charAt(0).toUpperCase() || '?';
  const hue = Array.from(name).reduce((a, c) => (a + c.charCodeAt(0)) % 360, 0);

  return (
    <div className="relative inline-block" style={{ width: size, height: size }}>
      {url ? (
        <img
          src={url}
          alt={name}
          className="w-full h-full rounded-full object-cover"
          style={{ width: size, height: size }}
        />
      ) : (
        <div
          className="w-full h-full rounded-full flex items-center justify-center text-white font-semibold"
          style={{
            width: size,
            height: size,
            background: `hsl(${hue} 60% 55%)`,
            fontSize: size * 0.4,
          }}
        >
          {initial}
        </div>
      )}
      {online !== undefined && (
        <span
          className={`absolute bottom-0 right-0 block rounded-full ring-2 ring-white ${
            online ? 'bg-green-500' : 'bg-slate-400'
          }`}
          style={{ width: size * 0.28, height: size * 0.28 }}
        />
      )}
    </div>
  );
}
