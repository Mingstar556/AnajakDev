import { Film } from 'lucide-react';

export function SkeletonLoader({ variant, label }) {
  if (variant === 'photo-grid') {
    return (
      <div className="flex flex-col gap-4">
        {label && <div className="font-mono text-xs text-[#dfc07c]">{label}</div>}
        <div className="grid grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="video-loader-shimmer h-52" />
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'audio') {
    return (
      <div className="flex flex-col gap-3">
        {label && <div className="font-mono text-xs text-[#dfc07c]">{label}</div>}
        <div className="video-loader-shimmer h-28 flex items-center gap-2 px-6">
          {Array.from({ length: 24 }, (_, idx) => (
            <div
              key={idx}
              className="flex-1 rounded-full bg-[#c8a45d]/30 animate-pulse"
              style={{
                height: `${24 + ((idx * 17) % 52)}%`,
                animationDelay: `${idx * 45}ms`,
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {label && <div className="font-mono text-xs text-[#dfc07c]">{label}</div>}
      <div className="video-loader-shimmer w-full aspect-video grid place-items-center">
        <div className="flex flex-col items-center gap-3 z-10">
          <div className="w-14 h-14 rounded-full border-2 border-[#c8a45d]/25 border-t-[#dfc07c] animate-spin grid place-items-center">
            <Film size={18} className="text-[#dfc07c]" />
          </div>
          <span className="font-mono text-xs text-[#a29e95]">Rendering video frames...</span>
        </div>
      </div>
    </div>
  );
}
