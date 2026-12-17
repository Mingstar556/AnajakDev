import { useEffect, useRef, useState } from 'react';
import { Upload, Play, Pause, Download } from 'lucide-react';
import { StudioShell } from '../components/StudioShell';
import { StudioShowcaseBanner } from '../components/StudioShowcaseBanner';
import { PromptBar } from '../components/PromptBar';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { AuthGateModal } from '../components/AuthGateModal';
import { useStudio } from '../context/StudioContext';
import { useAuth } from '../context/AuthContext';
import {
  createSampleStudioPhotoDataUrl,
  renderPhotoMotionFrame,
  recordCanvasToWebm,
  downloadBlob,
} from '../utils/canvasMedia';
import { backend } from '../services/backend';

const MOTION_MODES = ['Zoom In', 'Pan Left', 'Pan Right', 'Parallax Drift'];
const LOOP_STYLES = ['Smooth Loop', 'Ping-Pong'];

export function PhotoToVideoPage() {
  const { stagedPhotoUrl, addCreation } = useStudio();
  const { user, spendCredits } = useAuth();

  const [sourceUrl, setSourceUrl] = useState(
    () => stagedPhotoUrl || createSampleStudioPhotoDataUrl(0),
  );
  const [motionPrompt, setMotionPrompt] = useState('Subtle parallax drift across studio key light');
  const [motionMode, setMotionMode] = useState('Zoom In');
  const [loopStyle, setLoopStyle] = useState(LOOP_STYLES[0]);
  const [intensity, setIntensity] = useState(70);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeRender, setActiveRender] = useState(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [authGateOpen, setAuthGateOpen] = useState(false);

  const canvasRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
    };
    img.src = sourceUrl;
  }, [sourceUrl]);

  useEffect(() => {
    if (!activeRender || !canvasRef.current || !imgRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const loop = (now) => {
      const raw = ((now - start) / 4000) % 1;
      const progress = isPlaying
        ? loopStyle === 'Ping-Pong'
          ? 1 - Math.abs(raw * 2 - 1)
          : raw
        : 0.45;
      if (imgRef.current) {
        renderPhotoMotionFrame(
          ctx,
          imgRef.current,
          canvas.width,
          canvas.height,
          progress,
          motionMode,
          intensity,
        );
      }
      if (isPlaying) rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [activeRender, motionMode, loopStyle, intensity, isPlaying]);

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setSourceUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async ({ ratio = '16:9', model = 'Anajak Empire', effort = 'Medium', referencePhoto = null } = {}) => {
    if (!user) {
      setAuthGateOpen(true);
      return;
    }
    if (referencePhoto?.url) setSourceUrl(referencePhoto.url);
    setIsGenerating(true);
    try {
      await backend.submitGeneration({
        tool: 'photo-to-video',
        motionMode,
        loopStyle,
        intensity,
        ratio,
        model,
        effort,
      });
      spendCredits(8);
      setActiveRender({
        ratio,
        model,
        effort,
        w: ratio === '9:16' ? 540 : 960,
        h: ratio === '9:16' ? 960 : 540,
      });
      setIsPlaying(true);
      addCreation({
        tool: 'photo-to-video',
        prompt: motionPrompt.trim() || `Photo motion (${motionMode})`,
        meta: `${model} · ${effort} · ${ratio} · ${loopStyle}`,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = async () => {
    if (!canvasRef.current || !imgRef.current) return;
    setIsExporting(true);
    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const blob = await recordCanvasToWebm(
        canvas,
        (t) =>
          renderPhotoMotionFrame(
            ctx,
            imgRef.current,
            canvas.width,
            canvas.height,
            (t / 3) % 1,
            motionMode,
            intensity,
          ),
        3,
      );
      downloadBlob(blob, 'anajak-photo-motion.webm');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <StudioShell
      title="Photo to Video"
      subtitle="Upload a still frame, select your Anajak model & effort, and export smooth WebM motion."
    >
      <StudioShowcaseBanner variant="animate" />

      <div className="mb-5">
        <PromptBar
          value={motionPrompt}
          onChange={setMotionPrompt}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          placeholder="Describe camera drift or atmosphere..."
        />
      </div>

      <div className="glass-card p-6 mb-6 flex flex-col gap-5">
        <div className="grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] gap-5 items-center">
          <img
            src={sourceUrl}
            alt="Source frame"
            className="w-full aspect-video object-cover rounded-2xl border border-white/10"
          />

          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <label className="btn-obsidian px-4 py-2 text-xs cursor-pointer font-bold">
                <Upload size={14} />
                <span>Upload image</span>
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>

              {LOOP_STYLES.map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => setLoopStyle(style)}
                  className={
                    loopStyle === style
                      ? 'btn-gold px-3.5 py-1.5 text-xs'
                      : 'btn-obsidian px-3.5 py-1.5 text-xs text-[#a1a6b3]'
                  }
                >
                  {style}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {MOTION_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMotionMode(m)}
                  className={
                    motionMode === m
                      ? 'btn-gold px-4 py-1.5 text-xs'
                      : 'btn-obsidian px-4 py-1.5 text-xs text-[#a1a6b3]'
                  }
                >
                  {m}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-[#a1a6b3]">Intensity {intensity}%</span>
              <input
                type="range"
                min={20}
                max={100}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="accent-[#8429ff] flex-1 max-w-xs"
              />
            </div>
          </div>
        </div>
      </div>

      {isGenerating && (
        <div className="glass-card p-6">
          <SkeletonLoader variant="video" label="Generating motion frames..." />
        </div>
      )}

      {!isGenerating && activeRender && (
        <div className="glass-card p-6 fade-up">
          <div className="flex items-center justify-between gap-3 mb-4">
            <span className="font-mono text-xs text-[#ead191]">
              {activeRender.model} · {activeRender.effort} · {activeRender.ratio} · {motionMode}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="btn-obsidian px-4 py-1.5 text-xs font-bold"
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
            width={activeRender.w}
            height={activeRender.h}
            className="w-full max-h-[540px] object-contain rounded-2xl border border-white/10 bg-[#0d0e12] mx-auto"
          />
        </div>
      )}

      <AuthGateModal
        open={authGateOpen}
        onClose={() => setAuthGateOpen(false)}
        actionLabel="animate photos"
      />
    </StudioShell>
  );
}
