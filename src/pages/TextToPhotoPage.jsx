import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Clapperboard } from 'lucide-react';
import { StudioShell } from '../components/StudioShell';
import { StudioShowcaseBanner } from '../components/StudioShowcaseBanner';
import { PromptBar } from '../components/PromptBar';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { AuthGateModal } from '../components/AuthGateModal';
import { renderPhotoCanvas, downloadDataUrl } from '../utils/canvasMedia';
import { useStudio } from '../context/StudioContext';
import { useAuth } from '../context/AuthContext';
import { backend } from '../services/backend';

const STYLES = ['Obsidian Gold', 'Product Studio', 'Editorial Noir'];

export function TextToPhotoPage() {
  const navigate = useNavigate();
  const { addCreation, setStagedPhotoUrl } = useStudio();
  const { user, spendCredits } = useAuth();

  const [prompt, setPrompt] = useState(
    'Minimalist matte monolith lit by warm studio rim light',
  );
  const [style, setStyle] = useState(STYLES[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [authGateOpen, setAuthGateOpen] = useState(false);

  const handleGenerate = async ({ ratio = '16:9', model = 'Anajak Empire', effort = 'Medium' } = {}) => {
    if (!user) {
      setAuthGateOpen(true);
      return;
    }
    const clean = prompt.trim() || 'Studio monolith still';
    setIsGenerating(true);
    try {
      await backend.submitGeneration({
        tool: 'text-to-photo',
        prompt: clean,
        style,
        ratio,
        model,
        effort,
      });

      const canvas = document.createElement('canvas');
      canvas.width = ratio === '9:16' ? 480 : 720;
      canvas.height = ratio === '9:16' ? 854 : 405;
      const batch = [0, 1, 2, 3].map((idx) => {
        renderPhotoCanvas(canvas, clean, style, idx);
        return canvas.toDataURL('image/png');
      });

      spendCredits(4);
      setPhotos(batch);
      addCreation({
        tool: 'text-to-photo',
        prompt: clean,
        meta: `${model} · ${effort} · ${style} · ${ratio}`,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <StudioShell
      title="Text to Photo"
      subtitle="Generate four lighting variants per prompt and send any still to Photo to Video."
    >
      <StudioShowcaseBanner variant="photo" />

      <div className="mb-5">
        <PromptBar
          value={prompt}
          onChange={setPrompt}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          placeholder="Describe your still photograph..."
        />
      </div>

      <div className="glass-card p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#a1a6b3]">
          Lighting Preset
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {STYLES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStyle(s)}
              className={
                style === s
                  ? 'btn-gold px-4 py-1.5 text-xs'
                  : 'btn-obsidian px-4 py-1.5 text-xs text-[#a1a6b3]'
              }
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {isGenerating && (
        <div className="glass-card p-6">
          <SkeletonLoader variant="photo-grid" label="Rendering 4 variants..." />
        </div>
      )}

      {!isGenerating && photos.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 fade-up">
          {photos.map((url, idx) => (
            <div key={idx} className="glass-card p-3 flex flex-col gap-3">
              <img
                src={url}
                alt={`Generated variant ${idx + 1}`}
                className="w-full rounded-xl border border-white/10 object-cover"
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => downloadDataUrl(url, `anajak-photo-${idx + 1}.png`)}
                  className="btn-obsidian px-4 py-1.5 text-xs font-bold"
                >
                  <Download size={13} />
                  <span>Save PNG</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStagedPhotoUrl(url);
                    navigate('/photo-to-video');
                  }}
                  className="btn-gold px-4 py-1.5 text-xs"
                >
                  <Clapperboard size={13} />
                  <span>Animate</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AuthGateModal
        open={authGateOpen}
        onClose={() => setAuthGateOpen(false)}
        actionLabel="generate photos"
      />
    </StudioShell>
  );
}
