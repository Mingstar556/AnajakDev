import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Download, Film } from 'lucide-react';
import { StudioShell } from '../components/StudioShell';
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
const RATIOS = [
  { label: '16:9', w: 960, h: 540 },
  { label: '9:16', w: 540, h: 960 },
  { label: '1:1', w: 720, h: 720 },
];

export function TextToVideoPage() {
  const { addCreation } = useStudio();
  const { user, spendCredits } = useAuth();

  const [prompt, setPrompt] = useState(
    'Golden light sweeping across obsidian water, slow cinematic push in',
  );
  const [cameraMove, setCameraMove] = useState('Push In');
  const [ratio, setRatio] = useState(RATIOS[0]);
  const [speed, setSpeed] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activePrompt, setActivePrompt] = useState(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [authGateOpen, setAuthGateOpen] = useState(false);

  const canvasRef = useRef(null);

  useEffect(() => {
    if (!activePrompt || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const loop = (now) => {
      const elapsed = isPlaying ? ((now - start) / 1000) * speed : 1.5;
      renderVideoFrame(ctx, canvas.width, canvas.height, elapsed, {
        prompt: activePrompt,
        cameraMove,
        model: 'Anajak Motion',
        durationSec: 5,
      });
      if (isPlaying) rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [activePrompt, cameraMove, speed, ratio, isPlaying]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!user) {
      setAuthGateOpen(true);
      return;
    }
    const clean = prompt.trim() || 'Obsidian horizon at dusk';
    setIsGenerating(true);
    await backend.submitGeneration({
      tool: 'text-to-video',
      prompt: clean,
      cameraMove,
      ratio: ratio.label,
      speed,
    });
    spendCredits(12);
    setActivePrompt(clean);
    setIsPlaying(true);
    setIsGenerating(false);
    addCreation({
      tool: 'text-to-video',
      prompt: clean,
      meta: `${cameraMove} · ${ratio.label} · ${speed.toFixed(1)}x`,
    });
  };

  const handleExport = async () => {
    if (!canvasRef.current || !activePrompt) return;
    setIsExporting(true);
    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const blob = await recordCanvasToWebm(
        canvas,
        (t) =>
          renderVideoFrame(ctx, canvas.width, canvas.height, t * speed, {
            prompt: activePrompt,
            cameraMove,
            model: 'Anajak Motion',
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
      subtitle="Describe a scene, customize camera motion and framing, and export a WebM clip."
    >
      <form onSubmit={handleGenerate} className="glass-card p-6 mb-6 flex flex-col gap-5">
        <textarea
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your video scene..."
          className="w-full p-4 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none resize-y"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#a29e95]">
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
                      : 'btn-obsidian px-3.5 py-1.5 text-xs text-[#a29e95]'
                  }
                >
                  {move}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#a29e95]">
              Aspect Ratio &amp; Speed ({speed.toFixed(1)}x)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {RATIOS.map((r) => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => setRatio(r)}
                  className={
                    ratio.label === r.label
                      ? 'btn-gold px-3.5 py-1.5 text-xs font-mono'
                      : 'btn-obsidian px-3.5 py-1.5 text-xs font-mono text-[#a29e95]'
                  }
                >
                  {r.label}
                </button>
              ))}
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.1}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                aria-label="Motion speed"
                className="accent-[#c8a45d] flex-1 min-w-[100px]"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/10">
          <span className="font-mono text-xs text-[#a29e95]">Cost: 12 credits</span>
          <button type="submit" disabled={isGenerating} className="btn-gold px-6 py-2.5 text-sm">
            <Film size={15} />
            <span>{isGenerating ? 'Rendering...' : 'Generate Video'}</span>
          </button>
        </div>
      </form>

      {isGenerating && (
        <div className="glass-card p-6">
          <SkeletonLoader variant="video" label="Generating video frames..." />
        </div>
      )}

      {!isGenerating && activePrompt && (
        <div className="glass-card p-6 fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <span className="font-mono text-xs text-[#dfc07c] truncate max-w-lg">
              {activePrompt} · {ratio.label}
            </span>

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
            width={ratio.w}
            height={ratio.h}
            className="w-full max-h-[540px] object-contain rounded-2xl border border-white/10 bg-black mx-auto"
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
