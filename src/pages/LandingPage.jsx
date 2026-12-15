import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, Pause, Download, ArrowUpRight } from 'lucide-react';
import { STUDIO_LINKS } from '../components/Navbar';
import { PromptBar } from '../components/PromptBar';
import { TemplateStrip } from '../components/TemplateStrip';
import { SkeletonLoader } from '../components/SkeletonLoader';
import {
  renderVideoFrame,
  recordCanvasToWebm,
  downloadBlob,
} from '../utils/canvasMedia';
import { useStudio } from '../context/StudioContext';
import { useAuth } from '../context/AuthContext';
import { AuthGateModal } from '../components/AuthGateModal';
import { backend } from '../services/backend';

gsap.registerPlugin(ScrollTrigger);

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Write a scene or add a photo',
    body: 'Pick your aspect ratio, describe the shot, and optionally attach a reference frame.',
  },
  {
    step: '02',
    title: 'Direct motion and voice',
    body: 'Choose camera movement, animate a still image, or attach a cloned voice track.',
  },
  {
    step: '03',
    title: 'Export your media',
    body: 'Render frames directly and save WebM clips, PNG stills, or WAV audio.',
  },
];

export function LandingPage() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedConfig, setGeneratedConfig] = useState(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [authGateOpen, setAuthGateOpen] = useState(false);

  const pageRef = useRef(null);
  const progressRef = useRef(null);
  const canvasRef = useRef(null);
  const { addCreation } = useStudio();
  const { user } = useAuth();

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
      });

      if (progressRef.current) {
        gsap.to(progressRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
          },
        });
      }

      gsap.utils.toArray('.scroll-reveal').forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.65,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!generatedConfig || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const draw = (now) => {
      const elapsed = isPlaying ? (now - start) / 1000 : 1.4;
      renderVideoFrame(ctx, canvas.width, canvas.height, elapsed, {
        prompt: generatedConfig.prompt,
        cameraMove: 'Orbit',
        model: 'Anajak Motion',
        durationSec: 5,
      });
      if (isPlaying) rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [generatedConfig, isPlaying]);

  const handleGenerate = async ({ ratio = '16:9', referencePhoto = null } = {}) => {
    if (!user) {
      setAuthGateOpen(true);
      return;
    }
    const clean = prompt.trim() || 'Gold liquid silk over obsidian glass, slow orbit';
    setPrompt(clean);
    setIsGenerating(true);
    await backend.submitGeneration({
      tool: 'text-to-video',
      prompt: clean,
      ratio,
      hasReference: Boolean(referencePhoto),
    });
    setGeneratedConfig({ prompt: clean, ratio, referencePhoto });
    setIsGenerating(false);
    setIsPlaying(true);
    addCreation({
      tool: 'text-to-video',
      prompt: clean,
      meta: `${ratio}${referencePhoto ? ' · Ref Image' : ''}`,
    });
  };

  const handleExport = async () => {
    if (!canvasRef.current || !generatedConfig) return;
    setIsExporting(true);
    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const blob = await recordCanvasToWebm(
        canvas,
        (t) =>
          renderVideoFrame(ctx, canvas.width, canvas.height, t, {
            prompt: generatedConfig.prompt,
            cameraMove: 'Orbit',
            model: 'Anajak Motion',
            durationSec: 3,
          }),
        3,
      );
      downloadBlob(blob, 'anajak-clip.webm');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div ref={pageRef} className="min-h-screen bg-[#070709] text-[#f2f0eb] relative overflow-x-hidden">
      <div ref={progressRef} className="scroll-progress-bar" />

      <div
        className="bubble-orb w-96 h-96 bg-[#e5b53b]/24 top-16 -left-24"
        style={{ animationDelay: '0s' }}
      />
      <div
        className="bubble-orb w-[28rem] h-[28rem] bg-[#d99f26]/18 top-72 -right-28"
        style={{ animationDelay: '3.5s' }}
      />

      <section className="relative pt-28 pb-20 px-4">
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-25">
          <video
            src="/hero-bg.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#070709]/85 via-[#070709]/65 to-[#070709]" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="relative inline-block">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-7 left-0 right-0 h-7 overflow-hidden"
            >
              <svg
                width="28"
                height="24"
                viewBox="0 0 28 24"
                fill="none"
                className="critter-runner"
              >
                {/* Cute golden fox/cat silhouette */}
                <path
                  d="M6 16c0-4 3-7 8-7 2 0 3.5.6 4.8 1.5L22 7l1 4.2c1.2 1.2 2 2.8 2 4.8 0 2.2-1.8 4-4 4H9c-1.7 0-3-1.3-3-4z"
                  fill="#f3cc68"
                />
                <path d="M16 9l2-5 3 4" fill="#e5b53b" />
                <path d="M2 14c1.5-2 3.5-2.5 5-1.5" stroke="#f3cc68" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="21" cy="14" r="1" fill="#070709" />
              </svg>
            </div>

            <h1 className="hero-stagger font-display text-4xl sm:text-6xl font-bold tracking-tight leading-[1.08] text-[#f2f0eb]">
              Create video, images, and voice in one studio.
            </h1>
          </div>

          <p className="hero-stagger mt-4 max-w-2xl mx-auto text-base sm:text-lg text-[#a29e95]">
            Direct camera motion, generate image grids, animate stills, and render speech from a single workspace.
          </p>

          <div className="hero-stagger mt-9 relative z-30">
            <PromptBar
              value={prompt}
              onChange={setPrompt}
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
            />
          </div>

          {(isGenerating || generatedConfig) && (
            <div className="mt-8 max-w-4xl mx-auto glass-card p-5 text-left fade-up">
              {isGenerating ? (
                <SkeletonLoader variant="video" label="Generating preview..." />
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#c8a45d]/15 text-[#dfc07c] font-mono text-[11px]">
                        {generatedConfig.ratio}
                      </span>
                      <span className="font-mono text-xs text-[#f2f0eb] truncate max-w-md">
                        {generatedConfig.prompt}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsPlaying((p) => !p)}
                        className="btn-obsidian px-4 py-1.5 text-xs"
                      >
                        {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                        <span>{isPlaying ? 'Pause' : 'Play'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleExport}
                        disabled={isExporting}
                        className="btn-gold px-4 py-1.5 text-xs"
                      >
                        <Download size={13} />
                        <span>{isExporting ? 'Exporting...' : 'Export WebM'}</span>
                      </button>
                    </div>
                  </div>

                  <canvas
                    ref={canvasRef}
                    width={960}
                    height={540}
                    className="w-full rounded-2xl border border-white/10 bg-black"
                  />
                </>
              )}
            </div>
          )}

          <div className="hero-stagger relative z-10">
            <TemplateStrip onSelect={(presetPrompt) => setPrompt(presetPrompt)} />
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="scroll-reveal mb-8 text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f2f0eb]">
            Studio tools
          </h2>
          <p className="mt-1 text-sm text-[#a29e95]">
            Open any generator directly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {STUDIO_LINKS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.to}
                to={tool.to}
                className="scroll-reveal glass-card glass-card-hover p-6 flex flex-col justify-between gap-4 group"
              >
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 rounded-2xl bg-[#c8a45d]/12 border border-[#c8a45d]/25 text-[#dfc07c] grid place-items-center group-hover:scale-110 transition-transform">
                    <Icon size={20} />
                  </span>
                  <ArrowUpRight size={17} className="text-[#a29e95] group-hover:text-[#dfc07c] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
                <div>
                  <div className="font-display font-semibold text-base text-[#f2f0eb]">
                    {tool.label}
                  </div>
                  <p className="mt-1 text-xs text-[#a29e95] leading-relaxed">{tool.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-24">
        <div className="scroll-reveal glass-card p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          {WORKFLOW_STEPS.map((item) => (
            <div key={item.step}>
              <div className="font-mono text-xs text-[#dfc07c] mb-2">{item.step}</div>
              <h3 className="font-display text-lg font-semibold text-[#f2f0eb]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm text-[#a29e95]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <AuthGateModal
        open={authGateOpen}
        onClose={() => setAuthGateOpen(false)}
        actionLabel="generate video clips"
      />
    </div>
  );
}
