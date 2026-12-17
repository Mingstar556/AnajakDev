import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, Pause, Download } from 'lucide-react';
import { PromptBar } from '../PromptBar';
import { SkeletonLoader } from '../SkeletonLoader';
import { BACKGROUND_GALLERY, generateShowcaseGallery } from '../../utils/showcaseArt';

gsap.registerPlugin(ScrollTrigger);

const FLOAT_POSITIONS = [
  'left-8 xl:left-16 top-28 w-36 h-48 -rotate-6 ch01-art-tl',
  'right-8 xl:right-16 top-28 w-36 h-48 rotate-6 ch01-art-tr',
  'left-10 xl:left-20 bottom-10 w-40 h-44 rotate-3 ch01-art-bl',
  'right-10 xl:right-20 bottom-10 w-40 h-44 -rotate-3 ch01-art-br',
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
  const artMap = useMemo(() => generateShowcaseGallery(), []);
  const prefersReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-intro-pop',
        { y: 18, opacity: 0, scale: 0.985 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'expo.out',
          force3D: true,
        }
      );

      gsap.fromTo(
        '.ch01-art-inner',
        { scale: 0.92, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
          force3D: true,
        }
      );

      gsap.fromTo(
        '.tunnel-corridor',
        { scale: 1, z: 0, opacity: 1 },
        {
          scale: 2.45,
          z: 240,
          opacity: 0,
          force3D: true,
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

      // Synced scroll-out drift on background 2D & human posing artworks
      gsap.fromTo(
        '.ch01-art-tl',
        { x: 0, y: 0, scale: 1, opacity: 0.72 },
        {
          x: -140,
          y: -110,
          scale: 1.25,
          opacity: 0,
          force3D: true,
          ease: 'none',
          scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: 0.45 },
        }
      );
      gsap.fromTo(
        '.ch01-art-tr',
        { x: 0, y: 0, scale: 1, opacity: 0.72 },
        {
          x: 140,
          y: -110,
          scale: 1.25,
          opacity: 0,
          force3D: true,
          ease: 'none',
          scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: 0.45 },
        }
      );
      gsap.fromTo(
        '.ch01-art-bl',
        { x: 0, y: 0, scale: 1, opacity: 0.72 },
        {
          x: -150,
          y: 110,
          scale: 1.25,
          opacity: 0,
          force3D: true,
          ease: 'none',
          scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: 0.45 },
        }
      );
      gsap.fromTo(
        '.ch01-art-br',
        { x: 0, y: 0, scale: 1, opacity: 0.72 },
        {
          x: 150,
          y: 110,
          scale: 1.25,
          opacity: 0,
          force3D: true,
          ease: 'none',
          scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: 0.45 },
        }
      );

      gsap.fromTo(
        '.hero-focal-card',
        { y: 0, scale: 1, opacity: 1 },
        {
          y: -36,
          scale: 0.94,
          opacity: 0.2,
          force3D: true,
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
  }, [prefersReduced]);

  return (
    <section
      id="ch-hero"
      ref={sectionRef}
      className="snap-start relative min-h-[100dvh] pt-24 pb-10 flex items-center justify-center px-4 bg-[#141519] overflow-hidden"
    >
      {!prefersReduced && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-15">
          <video
            src="/hero-bg.mp4"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#141519]/75" />
        </div>
      )}

      {/* Rich 2D Art & Human Posing Background Photos synced to scroll-out */}
      {BACKGROUND_GALLERY.map((art, idx) => (
        <div
          key={art.id}
          aria-hidden="true"
          className={`hidden xl:block pointer-events-none absolute ${FLOAT_POSITIONS[idx]} rounded-2xl overflow-hidden border border-white/20 shadow-2xl z-[5] will-change-[transform,opacity]`}
        >
          <div className="ch01-art-inner w-full h-full relative">
            {artMap[art.id] && (
              <img
                src={artMap[art.id]}
                alt=""
                width={160}
                height={192}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/90 to-transparent">
              <div className="font-mono text-[9px] text-[#ead191] truncate">{art.tag}</div>
            </div>
          </div>
        </div>
      ))}

      {/* 4-Wall 3D Perspective Typography Corridor */}
      <div
        aria-hidden="true"
        className="tunnel-corridor tunnel-stage pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center select-none will-change-transform z-10"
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

      {/* Centered Simple Box: Prompt Bar + Model Selection + Ratio/Effort */}
      <div className="hero-focal-card relative z-20 w-full max-w-[600px] mx-auto text-center px-5 py-6 rounded-3xl bg-[#141519]/92 backdrop-blur-md border border-white/[0.1] shadow-[0_28px_90px_rgba(0,0,0,0.88)]">
        <h1 className="hero-intro-pop font-bold-display uppercase tracking-wide leading-[0.98] text-3xl sm:text-4xl text-white">
          Direct the{' '}
          <span className="font-sunday normal-case text-[#ead191]">frame.</span>
        </h1>

        <div className="hero-intro-pop mt-4">
          <PromptBar
            value={prompt}
            onChange={setPrompt}
            onGenerate={onGenerate}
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
