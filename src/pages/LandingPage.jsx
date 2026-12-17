import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  renderVideoFrame,
  recordCanvasToWebm,
  downloadBlob,
} from '../utils/canvasMedia';
import { useStudio } from '../context/StudioContext';
import { useAuth } from '../context/AuthContext';
import { AuthGateModal } from '../components/AuthGateModal';
import { backend } from '../services/backend';
import { CHAPTERS } from '../components/landing/chapters';
import { ScrollSpineSVG } from '../components/landing/ScrollSpineSVG';
import { Ch01HeroTunnel } from '../components/landing/Ch01HeroTunnel';
import { Ch02ParallaxFrames } from '../components/landing/Ch02ParallaxFrames';
import { Ch03KineticType } from '../components/landing/Ch03KineticType';
import { Ch04TemplateReel } from '../components/landing/Ch04TemplateReel';

const Ch05SplitReveal = lazy(() =>
  import('../components/landing/Ch05SplitReveal').then((m) => ({ default: m.Ch05SplitReveal }))
);
const Ch06WorkflowWorkbench = lazy(() =>
  import('../components/landing/Ch06WorkflowWorkbench').then((m) => ({
    default: m.Ch06WorkflowWorkbench,
  }))
);
const Ch07CameraRig = lazy(() =>
  import('../components/landing/Ch07CameraRig').then((m) => ({ default: m.Ch07CameraRig }))
);
const Ch08LightingFanOut = lazy(() =>
  import('../components/landing/Ch08LightingFanOut').then((m) => ({
    default: m.Ch08LightingFanOut,
  }))
);
const Ch09StillToMotion = lazy(() =>
  import('../components/landing/Ch09StillToMotion').then((m) => ({ default: m.Ch09StillToMotion }))
);
const Ch10VoiceWaveform = lazy(() =>
  import('../components/landing/Ch10VoiceWaveform').then((m) => ({ default: m.Ch10VoiceWaveform }))
);
const Ch11BuiltForMakers = lazy(() =>
  import('../components/landing/Ch11BuiltForMakers').then((m) => ({ default: m.Ch11BuiltForMakers }))
);
const Ch12CraftSpecs = lazy(() =>
  import('../components/landing/Ch12CraftSpecs').then((m) => ({ default: m.Ch12CraftSpecs }))
);
const Ch13PricingTriptych = lazy(() =>
  import('../components/landing/Ch13PricingTriptych').then((m) => ({
    default: m.Ch13PricingTriptych,
  }))
);
const Ch14GiantFooter = lazy(() =>
  import('../components/landing/Ch14GiantFooter').then((m) => ({ default: m.Ch14GiantFooter }))
);

gsap.registerPlugin(ScrollTrigger);

const CHAPTER_PLACEHOLDER = <section className="min-h-[100dvh] bg-[#141519]" aria-hidden="true" />;

export function LandingPage() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedConfig, setGeneratedConfig] = useState(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [authGateOpen, setAuthGateOpen] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  const pageRef = useRef(null);
  const progressRef = useRef(null);
  const spinePathRef = useRef(null);
  const canvasRef = useRef(null);

  const { addCreation } = useStudio();
  const { user } = useAuth();

  useEffect(() => {
    document.documentElement.classList.add('snap-page');
    return () => document.documentElement.classList.remove('snap-page');
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = CHAPTERS.findIndex((ch) => ch.id === entry.target.id);
            if (idx !== -1) setActiveChapterIdx(idx);
          }
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    );

    CHAPTERS.forEach((ch) => {
      const el = document.getElementById(ch.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    ScrollTrigger.config({ ignoreMobileResize: true });

    const ctx = gsap.context(() => {
      if (progressRef.current) {
        gsap.to(progressRef.current, {
          scaleX: 1,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: pageRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.45,
          },
        });
      }

      if (spinePathRef.current) {
        const len = spinePathRef.current.getTotalLength();
        spinePathRef.current.style.strokeDasharray = `${len}`;
        gsap.fromTo(
          spinePathRef.current,
          { strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: pageRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.5,
            },
          }
        );
      }
    }, pageRef);

    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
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
        model: generatedConfig.model || 'Motion 1.0',
        durationSec: 5,
      });
      if (isPlaying) rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [generatedConfig, isPlaying]);

  const handleGenerate = async ({ ratio = '16:9', referencePhoto = null, model = 'motion' } = {}) => {
    if (!user) {
      setAuthGateOpen(true);
      return;
    }
    const clean = prompt.trim() || 'Rain-slicked city street at dusk, slow Push In gimbal pass';
    setPrompt(clean);
    setIsGenerating(true);
    try {
      await backend.submitGeneration({
        tool: 'text-to-video',
        prompt: clean,
        ratio,
        model,
        hasReference: Boolean(referencePhoto),
      });
      setGeneratedConfig({ prompt: clean, ratio, model, referencePhoto });
      setIsPlaying(true);
      addCreation({
        tool: 'text-to-video',
        prompt: clean,
        meta: `${model} · ${ratio}${referencePhoto ? ' · Ref' : ''}`,
      });
    } finally {
      setIsGenerating(false);
    }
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
            model: generatedConfig.model || 'Motion 1.0',
            durationSec: 3,
          }),
        3,
      );
      downloadBlob(blob, 'anajak-clip.webm');
    } finally {
      setIsExporting(false);
    }
  };

  const scrollToChapter = (id) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleSelectTemplate = (presetPrompt) => {
    setPrompt(presetPrompt);
    scrollToChapter('ch-hero');
  };

  return (
    <div ref={pageRef} className="min-h-[100dvh] bg-[#141519] text-[#f5f6f8] relative overflow-x-clip">
      <div ref={progressRef} className="scroll-progress-bar" />

      <ScrollSpineSVG ref={spinePathRef} />

      <nav
        aria-label="Chapter navigation"
        className="hidden xl:flex pointer-events-none fixed right-2 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-1 w-8"
      >
        {CHAPTERS.map((ch, idx) => {
          const active = idx === activeChapterIdx;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => scrollToChapter(ch.id)}
              aria-label={`Jump to ${ch.num} ${ch.label}`}
              className="group pointer-events-auto relative w-8 h-6 grid place-items-center cursor-pointer"
            >
              <span className="pointer-events-none absolute right-8 top-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 text-white bg-black/85 backdrop-blur-md transition-opacity duration-200">
                {ch.num} · {ch.label}
              </span>
              <span
                className={`block w-1.5 h-1.5 rounded-full transition-[transform,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  active
                    ? 'scale-x-[1.3] scale-y-[2.4] bg-white shadow-[0_0_12px_rgba(255,255,255,0.65)]'
                    : 'bg-white/30 group-hover:bg-white/85'
                }`}
              />
            </button>
          );
        })}
      </nav>

      <Ch01HeroTunnel
        prompt={prompt}
        setPrompt={setPrompt}
        onGenerate={handleGenerate}
        isGenerating={isGenerating}
        generatedConfig={generatedConfig}
        canvasRef={canvasRef}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        isExporting={isExporting}
        onExport={handleExport}
      />
      <Ch02ParallaxFrames />
      <Ch03KineticType />
      <Ch04TemplateReel onSelect={handleSelectTemplate} />

      <Suspense fallback={CHAPTER_PLACEHOLDER}><Ch05SplitReveal /></Suspense>
      <Suspense fallback={CHAPTER_PLACEHOLDER}><Ch06WorkflowWorkbench /></Suspense>
      <Suspense fallback={CHAPTER_PLACEHOLDER}><Ch07CameraRig /></Suspense>
      <Suspense fallback={CHAPTER_PLACEHOLDER}><Ch08LightingFanOut /></Suspense>
      <Suspense fallback={CHAPTER_PLACEHOLDER}><Ch09StillToMotion /></Suspense>
      <Suspense fallback={CHAPTER_PLACEHOLDER}><Ch10VoiceWaveform /></Suspense>
      <Suspense fallback={CHAPTER_PLACEHOLDER}><Ch11BuiltForMakers /></Suspense>
      <Suspense fallback={CHAPTER_PLACEHOLDER}><Ch12CraftSpecs /></Suspense>
      <Suspense fallback={CHAPTER_PLACEHOLDER}><Ch13PricingTriptych /></Suspense>
      <Suspense fallback={CHAPTER_PLACEHOLDER}><Ch14GiantFooter /></Suspense>

      <AuthGateModal
        open={authGateOpen}
        onClose={() => setAuthGateOpen(false)}
        actionLabel="generate video clips"
      />
    </div>
  );
}
