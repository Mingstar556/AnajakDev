import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Download } from 'lucide-react';
import { StudioShell } from '../components/StudioShell';
import { StudioShowcaseBanner } from '../components/StudioShowcaseBanner';
import { PromptBar } from '../components/PromptBar';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { AuthGateModal } from '../components/AuthGateModal';
import { useStudio } from '../context/StudioContext';
import { useAuth } from '../context/AuthContext';
import {
  renderVideoFrame,
  recordCanvasToWebm,
  downloadBlob,
} from '../utils/canvasMedia';
import { backend } from '../services/backend';

const CAMERA_MOVES = ['Push In', 'Orbit', 'Pan Right', 'Static'];

export function TextToVideoPage() {
  const { addCreation } = useStudio();
  const { user, spendCredits } = useAuth();

  const [prompt, setPrompt] = useState(
    'Golden light sweeping across obsidian water, slow push in',
  );
  const [cameraMove, setCameraMove] = useState('Push In');
  const [speed, setSpeed] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeRender, setActiveRender] = useState(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [authGateOpen, setAuthGateOpen] = useState(false);

  const canvasRef = useRef(null);

  useEffect(() => {
    if (!activeRender || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const loop = (now) => {
      const elapsed = isPlaying ? ((now - start) / 1000) * speed : 1.5;
      renderVideoFrame(ctx, canvas.width, canvas.height, elapsed, {
        prompt: activeRender.prompt,
        cameraMove,
        model: activeRender.model,
        durationSec: 5,
      });
      if (isPlaying) rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [activeRender, cameraMove, speed, isPlaying]);

  const handleGenerate = async ({ ratio = '16:9', model = 'Anajak Empire', effort = 'Medium' } = {}) => {
    if (!user) {
      setAuthGateOpen(true);
      return;
    }
    const clean = prompt.trim() || 'Dark slate horizon at dusk';
    setIsGenerating(true);
    try {
      await backend.submitGeneration({
        tool: 'text-to-video',
        prompt: clean,
        cameraMove,
        ratio,
        model,
        effort,
        speed,
      });
      spendCredits(12);
      setActiveRender({
        prompt: clean,
        ratio,
        model,
        effort,
        w: ratio === '9:16' ? 540 : 960,
        h: ratio === '9:16' ? 960 : 540,
      });
      setIsPlaying(true);
      addCreation({
        tool: 'text-to-video',
        prompt: clean,
        meta: `${model} · ${effort} · ${cameraMove} · ${ratio}`,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = async () => {
    if (!canvasRef.current || !activeRender) return;
    setIsExporting(true);
    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const blob = await recordCanvasToWebm(
        canvas,
        (t) =>
          renderVideoFrame(ctx, canvas.width, canvas.height, t * speed, {
            prompt: activeRender.prompt,
            cameraMove,
            model: activeRender.model,
            durationSec: 5,
          }),
        3,
      );
      downloadBlob(blob, 'anajak-text-to-video.webm');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <StudioShell
      title="Text to Video"
      subtitle="Pick your Anajak model, set effort level, select 9:16 or 16:9 framing, and export a WebM clip."
    >
      <StudioShowcaseBanner
        variant="video"
        accentText="Lock axial Push In, radial Orbit, or lateral Pan Right motion across 9:16 vertical and 16:9 cinema frames."
      />

      <div className="mb-5">
        <PromptBar
          value={prompt}
          onChange={setPrompt}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          placeholder="Describe your video scene..."
        />
      </div>

      {/* Camera Motion & Speed Strip */}
      <div className="glass-card p-5 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#a1a6b3]">
            Camera Motion
          </span>
          <div className="flex flex-wrap gap-2">
            {CAMERA_MOVES.map((move) => (
              <button
                key={move}
                type="button"
                onClick={() => setCameraMove(move)}
                className={
                  cameraMove === move
                    ? 'btn-gold px-3.5 py-1.5 text-xs'
                    : 'btn-obsidian px-3.5 py-1.5 text-xs text-[#a1a6b3]'
                }
              >
                {move}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#a1a6b3]">
            Playback Speed ({speed.toFixed(1)}x)
          </span>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.1}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            aria-label="Motion speed"
            className="accent-[#8429ff] w-full"
          />
        </div>
      </div>

      {isGenerating && (
        <div className="glass-card p-6">
          <SkeletonLoader variant="video" label="Generating video frames..." />
        </div>
      )}

      {!isGenerating && activeRender && (
        <div className="glass-card p-6 fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <span className="font-mono text-xs text-[#ead191] truncate max-w-lg">
              {activeRender.model} · {activeRender.effort} · {activeRender.ratio} · {activeRender.prompt}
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
        actionLabel="generate videos"
      />
    </StudioShell>
  );
}
