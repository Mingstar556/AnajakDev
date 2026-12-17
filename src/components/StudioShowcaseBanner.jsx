import { useEffect, useRef } from 'react';

/**
 * Per-page animated visual showcase tailored to each studio discipline.
 */
export function StudioShowcaseBanner({ variant = 'video', accentText = 'Live Motion Rig' }) {
  const waveBarsRef = useRef([]);

  useEffect(() => {
    if (variant !== 'voice' && variant !== 'speech') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    const start = performance.now();
    const tick = (now) => {
      const t = (now - start) / 1000;
      waveBarsRef.current.forEach((bar, i) => {
        if (!bar) return;
        const amp = 0.25 + 0.72 * Math.abs(Math.sin(t * 2.8 + i * 0.42));
        bar.style.transform = `scaleY(${amp.toFixed(3)})`;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [variant]);

  if (variant === 'photo') {
    return (
      <div className="glass-card p-5 mb-6 border-white/15 bg-gradient-to-r from-[#191b24] via-[#1b1824] to-[#171920] overflow-hidden relative">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#ffd41f]">
              4-UP STUDIO LIGHTING SHOWCASE
            </span>
            <h2 className="mt-1 font-athletic text-xl text-white">
              Four key-light takes per single prompt
            </h2>
            <p className="mt-1 text-xs text-[#a1a6b3] max-w-md">
              Compare Hard Key, Warm Tungsten, Rim Separation, and Natural Bounce side-by-side before exporting PNGs.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {[
              { label: 'KEY', grad: 'from-[#d8b86a] to-[#3b2d14]', rot: '-rotate-6' },
              { label: 'TUNGSTEN', grad: 'from-[#7c8cff] to-[#1c2340]', rot: '-rotate-2' },
              { label: 'EMERALD', grad: 'from-[#22e56b] to-[#11331e]', rot: 'rotate-2' },
              { label: 'CRIMSON', grad: 'from-[#ff4f5e] to-[#3b1218]', rot: 'rotate-6' },
            ].map((card, i) => (
              <div
                key={card.label}
                className={`w-14 h-20 rounded-xl bg-gradient-to-br ${card.grad} ${card.rot} border border-white/25 shadow-xl grid place-items-end p-1.5 transition-transform duration-500 hover:rotate-0 hover:scale-110`}
                style={{ animationDelay: `${i * 120}ms` }}
              >
                <span className="font-mono text-[8px] font-bold text-white bg-black/50 px-1 rounded">
                  {card.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'animate') {
    return (
      <div className="glass-card p-5 mb-6 border-white/15 bg-gradient-to-r from-[#161924] via-[#1b1724] to-[#141519] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#e08bff]">
              MULTI-PLANE DEPTH SHOWCASE
            </span>
            <h2 className="mt-1 font-athletic text-xl text-white">
              Turn static stills into fluid parallax shots
            </h2>
            <p className="mt-1 text-xs text-[#a1a6b3] max-w-md">
              Foreground subjects separate cleanly from background plates during Zoom, Pan, or Parallax Drift.
            </p>
          </div>

          <div className="relative w-44 h-24 rounded-2xl bg-[#0e1016] border border-white/15 overflow-hidden flex items-center justify-center">
            <div className="absolute inset-2 rounded-xl bg-gradient-to-br from-[#8429ff]/30 to-[#22e56b]/20 animate-pulse" />
            <div className="relative z-10 w-16 h-12 rounded-xl bg-gradient-to-br from-[#ead191] to-[#c75e30] border border-white/40 shadow-xl grid place-items-center transition-transform duration-700 hover:scale-110">
              <span className="font-mono text-[9px] font-bold text-[#141519]">DRIFT 2.5D</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'voice' || variant === 'speech') {
    return (
      <div className="glass-card p-5 mb-6 border-white/15 bg-gradient-to-r from-[#191526] via-[#1c172b] to-[#141519]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#e08bff]">
              48KHZ ACOUSTIC LAB · LIVE WAVEFORM
            </span>
            <h2 className="mt-1 font-athletic text-xl text-white">
              {variant === 'voice'
                ? 'Capture clean vocal fingerprints in seconds'
                : 'Shape pitch & cadence for broadcast WAV output'}
            </h2>
            <p className="mt-1 text-xs text-[#a1a6b3] max-w-md">
              {accentText}
            </p>
          </div>

          <div className="flex items-center gap-1 h-16 px-4 rounded-2xl bg-[#100e18] border border-white/10">
            {Array.from({ length: 18 }, (_, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  waveBarsRef.current[idx] = el;
                }}
                className="w-1.5 h-11 rounded-full bg-gradient-to-t from-[#8429ff] via-[#c299ff] to-[#ead191] origin-center will-change-transform"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Default: Video / Home Studio Showcase
  return (
    <div className="glass-card p-5 mb-6 border-white/15 bg-gradient-to-r from-[#111916] via-[#161a24] to-[#141519] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#22e56b]">
            CAMERA RIG &amp; TIMELINE ENGINE
          </span>
          <h2 className="mt-1 font-athletic text-xl text-white">
            Direct Push In, Orbit, or Pan Right in 9:16 &amp; 16:9
          </h2>
          <p className="mt-1 text-xs text-[#a1a6b3] max-w-md">
            {accentText}
          </p>
        </div>

        <div className="relative w-44 h-24 rounded-2xl bg-[#0d1016] border border-white/15 flex items-center justify-center overflow-hidden">
          <span className="w-20 h-20 rounded-full border border-dashed border-[#22e56b]/55 animate-[spin_10s_linear_infinite] absolute" />
          <span className="w-12 h-12 rounded-full border border-[#8429ff]/65 animate-[spin_6s_linear_infinite_reverse] absolute" />
          <span className="relative z-10 font-mono text-[10px] font-bold text-[#ead191]">
            ORBIT RIG
          </span>
        </div>
      </div>
    </div>
  );
}
