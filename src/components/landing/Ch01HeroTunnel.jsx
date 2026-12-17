import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, Pause, Download } from 'lucide-react';
import { PromptBar } from '../PromptBar';
import { SkeletonLoader } from '../SkeletonLoader';

gsap.registerPlugin(ScrollTrigger);

const HERO_MODELS = [
  { id: 'motion', label: 'Motion 1.0' },
  { id: 'frames', label: 'Frame 4-Up' },
  { id: 'drift', label: 'Still Drift' },
  { id: 'voice', label: 'Voice 48kHz' },
];

export function Ch01HeroTunnel({
  prompt,
  setPrompt,
  onGenerate,
  isGenerating,
  generatedConfig,
  canvasRef,
  isPlaying,
  setIsPlaying,
  isExporting,
  onExport,
}) {
  const sectionRef = useRef(null);
  const [selectedModel, setSelectedModel] = useState(HERO_MODELS[0].id);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-intro-pop', {
        y: 12,
        duration: 0.55,
        stagger: 0.05,
        ease: 'power2.out',
      });

      gsap.fromTo(
        '.tunnel-corridor',
        { scale: 1, opacity: 1 },
        {
          scale: 2.45,
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        }
      );

      gsap.fromTo(
        '.tunnel-floater-left',
        { x: -24, y: 16, opacity: 0.45 },
        {
          x: -115,
          y: -65,
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.45,
          },
        }
      );

      gsap.fromTo(
        '.tunnel-floater-right',
        { x: 24, y: -12, opacity: 0.45 },
        {
          x: 115,
          y: -75,
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.45,
          },
        }
      );

      gsap.fromTo(
        '.hero-focal-card',
        { y: 0, scale: 1, opacity: 1 },
        {
          y: -40,
          scale: 0.94,
          opacity: 0.2,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.45,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="ch-hero"
      ref={sectionRef}
      className="snap-start relative min-h-[100dvh] flex items-center justify-center px-4 bg-[#141519] overflow-hidden"
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-15">
        <video
          src="/hero-bg.mp4"
          autoPlay={!window.matchMedia('(prefers-reduced-motion: reduce)').matches}
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#141519]/75" />
      </div>

      {/* 4-Wall 3D Perspective Typography Corridor */}
      <div
        aria-hidden="true"
        className="tunnel-corridor tunnel-stage pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center select-none will-change-transform"
      >
        <div className="tunnel-wall-top absolute top-[88px] sm:top-[92px] inset-x-0 flex flex-col items-center text-center">
          <span className="font-bold-display uppercase text-[11.5vw] sm:text-[8.2vw] leading-[0.82] tracking-tight text-[#8429ff] opacity-90">
            ZERO TIMELINE BLOAT
          </span>
        </div>

        <div className="tunnel-wall-bottom absolute -bottom-3 inset-x-0 flex flex-col items-center text-center">
          <span className="font-bold-display uppercase text-[9.5vw] sm:text-[7.8vw] leading-[0.85] tracking-tight text-[#8429ff] opacity-90">
            CLOUD RENDER ENGINE
          </span>
        </div>

        <div className="tunnel-wall-left hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 flex-col items-start pl-2">
          <span className="font-bold-display uppercase text-[6.5vw] leading-[0.82] tracking-tight text-[#8429ff]/85">
            FRAME BY
          </span>
          <span className="font-bold-display uppercase text-[9.2vw] leading-[0.82] tracking-tight text-[#8429ff]">
            FRAME
          </span>
        </div>

        <div className="tunnel-wall-right hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 flex-col items-end pr-2">
          <span className="font-bold-display uppercase text-[6.5vw] leading-[0.82] tracking-tight text-[#8429ff]/85">
            STILLS &amp;
          </span>
          <span className="font-bold-display uppercase text-[9.2vw] leading-[0.82] tracking-tight text-[#8429ff]">
            MOTION
          </span>
        </div>
      </div>

      {/* Floating Accent Badges */}
      <div
        aria-hidden="true"
        className="tunnel-floater-left hidden lg:flex pointer-events-none absolute left-14 top-28 w-24 h-28 rounded-2xl bg-gradient-to-br from-[#22e56b]/25 to-[#141519] border border-white/10 items-end p-2.5"
      >
        <span className="font-mono text-[10px] text-[#22e56b]">16:9 Clip</span>
      </div>
      <div
        aria-hidden="true"
        className="tunnel-floater-right hidden lg:flex pointer-events-none absolute right-14 bottom-24 w-24 h-28 rounded-2xl bg-gradient-to-br from-[#ffd41f]/25 to-[#141519] border border-white/10 items-end p-2.5"
      >
        <span className="font-mono text-[10px] text-[#ffd41f]">48kHz WAV</span>
      </div>

      {/* Centered Simple Box: Title + Model Selection + Prompt Bar */}
      <div className="hero-focal-card relative z-20 w-full max-w-[580px] mx-auto text-center px-5 py-6 rounded-3xl bg-[#141519]/90 backdrop-blur-md border border-white/[0.09] shadow-[0_28px_90px_rgba(0,0,0,0.88)]">
        <h1 className="hero-intro-pop font-bold-display uppercase tracking-wide leading-[0.98] text-3xl sm:text-4xl text-white">
          Direct the{' '}
          <span className="font-sunday normal-case text-[#ead191]">frame.</span>
        </h1>

        <div
          role="group"
          aria-label="Select studio model"
          className="hero-intro-pop mt-4 inline-flex flex-wrap items-center justify-center gap-1.5 p-1 rounded-full bg-white/[0.05] border border-white/10"
        >
          {HERO_MODELS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedModel(m.id)}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                selectedModel === m.id
                  ? 'bg-white text-[#141519]'
                  : 'text-[#a1a6b3] hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="hero-intro-pop mt-3">
          <PromptBar
            value={prompt}
            onChange={setPrompt}
            onGenerate={(opts) => onGenerate({ ...opts, model: selectedModel })}
            isGenerating={isGenerating}
            placeholder="Describe your scene..."
            compact
          />
        </div>

        {(isGenerating || generatedConfig) && (
          <div className="mt-4 glass-card p-3.5 text-left fade-up">
            {isGenerating ? (
              <SkeletonLoader variant="video" label="Generating preview..." />
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-white font-mono text-[10px]">
                      {generatedConfig.ratio}
                    </span>
                    <span className="font-mono text-xs text-white truncate max-w-[220px]">
                      {generatedConfig.prompt}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="btn-obsidian px-3 py-1 text-[11px] font-bold"
                    >
                      {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                      <span>{isPlaying ? 'Pause' : 'Play'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={onExport}
                      disabled={isExporting}
                      className="btn-gold px-3 py-1 text-[11px]"
                    >
                      <Download size={12} />
                      <span>{isExporting ? '...' : 'Export'}</span>
                    </button>
                  </div>
                </div>

                <canvas
                  ref={canvasRef}
                  width={960}
                  height={540}
                  className="w-full rounded-xl border border-white/10 bg-[#0d0e12]"
                />
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
