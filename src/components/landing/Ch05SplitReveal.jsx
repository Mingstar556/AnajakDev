import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Layers, ArrowRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export function Ch05SplitReveal() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const scrollPctRef = useRef(22);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stage.style.setProperty('--split', '50');
      return;
    }

    const setSplit = gsap.quickSetter(stage, '--split');
    setSplit(22);

    const ctx = gsap.context(() => {
      const state = { pct: 22 };
      gsap.to(state, {
        pct: 82,
        ease: 'none',
        onUpdate: () => {
          scrollPctRef.current = state.pct;
          setSplit(state.pct);
        },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
          end: 'bottom 25%',
          scrub: 0.5,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handlePointerMove = (e) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const pct = Math.max(12, Math.min(88, ((e.clientX - rect.left) / rect.width) * 100));
    stageRef.current.style.setProperty('--split', pct.toFixed(2));
  };

  const handlePointerLeave = () => {
    if (!stageRef.current) return;
    const current = parseFloat(stageRef.current.style.getPropertyValue('--split')) || scrollPctRef.current;
    const state = { pct: current };
    gsap.to(state, {
      pct: scrollPctRef.current,
      duration: 0.45,
      ease: 'power3.out',
      onUpdate: () => stageRef.current?.style.setProperty('--split', state.pct.toFixed(2)),
    });
  };

  return (
    <section
      id="ch-split"
      ref={sectionRef}
      className="snap-start relative min-h-[100dvh] w-full flex flex-col justify-center pt-[92px] pb-8 px-6 xl:px-12 overflow-hidden bg-gradient-to-b from-[#141519] via-[#111616] to-[#0f1714]"
    >
      <div className="max-w-[1320px] mx-auto w-full">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#7c8cff]">
              CHAPTER 05 // THE FRICTION VS UNITY
            </span>
            <h2 className="mt-1 font-bold-display uppercase text-3xl xl:text-5xl text-white leading-[0.95]">
              Five browser tabs is not a studio.{' '}
              <span className="font-sunday normal-case text-[#22e56b]">One Unified Canvas.</span>
            </h2>
          </div>
          <span className="font-mono text-xs text-[#a1a6b3]">
            Scroll or drag divider across the canvas
          </span>
        </div>

        <div
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="min-h-[480px] h-auto md:h-[480px] xl:h-[530px] rounded-3xl border border-white/15 overflow-hidden relative select-none shadow-2xl cursor-ew-resize touch-pan-y"
          style={{ '--split': 22 }}
        >
          {/* Base Layer: Fragmented Workflow */}
          <div className="absolute inset-0 bg-[#141519] p-8 sm:p-12 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 font-mono text-xs text-[#a1a6b3]">
                BEFORE // FRAGMENTED STACK
              </span>
              <span className="font-mono text-xs text-[#707584]">STILLS · VIDEO · AUDIO DISCONNECTED</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
              {[
                'Disjointed subscriptions and scattered credit wallets',
                'Still frames trapped outside your motion pipeline',
                'Compressed voice downloads that clip in the final mix',
                'Constant re-uploading between incompatible aspect ratios',
              ].map((pain, idx) => (
                <div
                  key={pain}
                  className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-4 flex items-start gap-3"
                >
                  <span className="font-mono text-xs text-[#ff4f5e]">0{idx + 1}</span>
                  <span className="text-sm text-[#a1a6b3]">{pain}</span>
                </div>
              ))}
            </div>

            <div className="font-mono text-xs text-[#707584]">
              Hover or scroll right to wipe →
            </div>
          </div>

          {/* Clipped Overlay: Anajak Unified Studio */}
          <div
            className="absolute inset-0 bg-gradient-to-br from-[#0d2820] via-[#174636] to-[#233228] p-8 sm:p-12 flex flex-col justify-between will-change-[clip-path]"
            style={{ clipPath: 'inset(0 calc(100% - var(--split, 22) * 1%) 0 0)' }}
          >
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-[#22e56b]/20 border border-[#22e56b]/50 font-mono text-xs text-[#22e56b] font-bold">
                AFTER // ANAJAK UNIFIED CANVAS
              </span>
              <span className="font-mono text-xs text-[#ead191] inline-flex items-center gap-1.5">
                <Layers size={13} /> ONE WORKSPACE
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
              {[
                'Frame Studio, Motion Engine, and Audio Lab in one workspace',
                'Send any 4-up PNG straight into Photo to Video motion',
                'Clone once, score every cut in uncompressed 48kHz WAV',
                'Switch 16:9, 9:16, and 1:1 without leaving the browser',
              ].map((win, idx) => (
                <div
                  key={win}
                  className="rounded-2xl border border-[#22e56b]/30 bg-black/35 backdrop-blur-sm p-4 flex items-start gap-3"
                >
                  <span className="font-mono text-xs text-[#22e56b] font-bold">0{idx + 1}</span>
                  <span className="text-sm font-medium text-white">{win}</span>
                </div>
              ))}
            </div>

            <div className="font-mono text-xs text-[#ead191] inline-flex items-center gap-2">
              WEBM · PNG · 48KHZ WAV <ArrowRight size={13} />
            </div>
          </div>

          {/* Interactive Split Handle */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white/85 pointer-events-none z-30 shadow-[0_0_16px_rgba(255,255,255,0.6)]"
            style={{ left: 'calc(var(--split, 22) * 1%)' }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white text-[#141519] grid place-items-center font-mono text-xs font-bold shadow-xl">
              ↔
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
