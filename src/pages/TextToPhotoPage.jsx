import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Clapperboard, Image as ImageIcon } from 'lucide-react';
import { StudioShell } from '../components/StudioShell';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { AuthGateModal } from '../components/AuthGateModal';
import { renderPhotoCanvas, downloadDataUrl } from '../utils/canvasMedia';
import { useStudio } from '../context/StudioContext';
import { useAuth } from '../context/AuthContext';
import { backend } from '../services/backend';

const STYLES = ['Obsidian Gold', 'Product Studio', 'Editorial Noir'];
const PHOTO_RATIOS = [
  { label: '3:2', w: 720, h: 480 },
  { label: '1:1', w: 640, h: 640 },
  { label: '9:16', w: 480, h: 854 },
];

export function TextToPhotoPage() {
  const navigate = useNavigate();
  const { addCreation, setStagedPhotoUrl } = useStudio();
  const { user, spendCredits } = useAuth();

  const [prompt, setPrompt] = useState(
    'Minimalist matte black monolith lit by warm gold rim light',
  );
  const [style, setStyle] = useState(STYLES[0]);
  const [ratio, setRatio] = useState(PHOTO_RATIOS[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [authGateOpen, setAuthGateOpen] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!user) {
      setAuthGateOpen(true);
      return;
    }
    const clean = prompt.trim() || 'Obsidian Gold studio still';
    setIsGenerating(true);
    await backend.submitGeneration({
      tool: 'text-to-photo',
      prompt: clean,
      style,
      ratio: ratio.label,
    });

    const canvas = document.createElement('canvas');
    canvas.width = ratio.w;
    canvas.height = ratio.h;
    const batch = [0, 1, 2, 3].map((idx) => {
      renderPhotoCanvas(canvas, clean, style, idx);
      return canvas.toDataURL('image/png');
    });

    spendCredits(4);
    setPhotos(batch);
    setIsGenerating(false);
    addCreation({
      tool: 'text-to-photo',
      prompt: clean,
      meta: `${style} · ${ratio.label} · 4 images`,
    });
  };

  return (
    <StudioShell
      title="Text to Photo"
      subtitle="Generate four lighting variants per prompt and send any still to Photo to Video."
    >
      <form onSubmit={handleGenerate} className="glass-card p-6 mb-6 flex flex-col gap-5">
        <textarea
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your image..."
          className="w-full p-4 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none resize-y"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {STYLES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStyle(s)}
                className={
                  style === s
                    ? 'btn-gold px-4 py-1.5 text-xs'
                    : 'btn-obsidian px-4 py-1.5 text-xs text-[#a29e95]'
                }
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {PHOTO_RATIOS.map((r) => (
              <button
                key={r.label}
                type="button"
                onClick={() => setRatio(r)}
                className={
                  ratio.label === r.label
                    ? 'btn-gold px-3 py-1.5 text-xs font-mono'
                    : 'btn-obsidian px-3 py-1.5 text-xs font-mono text-[#a29e95]'
                }
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/10">
          <span className="font-mono text-xs text-[#a29e95]">Cost: 4 credits</span>
          <button type="submit" disabled={isGenerating} className="btn-gold px-6 py-2.5 text-sm">
            <ImageIcon size={15} />
            <span>{isGenerating ? 'Rendering...' : 'Generate 4 Photos'}</span>
          </button>
        </div>
      </form>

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
                  className="btn-obsidian px-4 py-1.5 text-xs"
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
