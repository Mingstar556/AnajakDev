import { useState } from 'react';
import { Volume2, Download } from 'lucide-react';
import { StudioShell } from '../components/StudioShell';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { AuthGateModal } from '../components/AuthGateModal';
import { useStudio } from '../context/StudioContext';
import { useAuth } from '../context/AuthContext';
import { generateSynthSpeechWav, downloadBlob } from '../utils/canvasMedia';
import { backend } from '../services/backend';

export function TextToSpeechPage() {
  const { clonedVoices, selectedVoiceId, setSelectedVoiceId, addCreation } = useStudio();
  const { user, spendCredits } = useAuth();

  const [script, setScript] = useState(
    'Welcome to Anajak Studio. Direct motion, frames, and voice in one place.',
  );
  const [pitch, setPitch] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);
  const [authGateOpen, setAuthGateOpen] = useState(false);

  const activeVoice = clonedVoices.find((v) => v.id === selectedVoiceId);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!user) {
      setAuthGateOpen(true);
      return;
    }
    const clean = script.trim() || 'Anajak Studio voice track.';
    setIsGenerating(true);
    const effectivePitch = activeVoice ? pitch * (activeVoice.pitchFactor || 1) : pitch;
    await backend.submitGeneration({
      tool: 'text-to-speech',
      script: clean,
      pitch: effectivePitch,
    });

    const wav = generateSynthSpeechWav(clean, effectivePitch);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(wav);
    setAudioUrl(URL.createObjectURL(wav));
    spendCredits(2);
    setIsGenerating(false);

    addCreation({
      tool: 'text-to-speech',
      prompt: clean.slice(0, 60),
      meta: activeVoice ? activeVoice.name : 'Studio Voice',
    });
  };

  return (
    <StudioShell
      title="Text to Speech"
      subtitle="Select a voice profile, tune pitch, and export spoken audio as WAV."
    >
      <form onSubmit={handleGenerate} className="glass-card p-6 mb-6 flex flex-col gap-5">
        <textarea
          rows={4}
          value={script}
          onChange={(e) => setScript(e.target.value)}
          placeholder="Enter your script..."
          className="w-full p-4 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none resize-y"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <select
            value={selectedVoiceId || ''}
            onChange={(e) => setSelectedVoiceId(e.target.value || null)}
            aria-label="Select voice profile"
            className="px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 text-sm text-[#f2f0eb] outline-none"
          >
            <option value="">Studio Voice (Default)</option>
            {clonedVoices.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.accent})
              </option>
            ))}
          </select>

          <label className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10">
            <span className="font-mono text-xs text-[#a29e95]">
              Pitch {pitch.toFixed(2)}x
            </span>
            <input
              type="range"
              min={0.75}
              max={1.35}
              step={0.05}
              value={pitch}
              onChange={(e) => setPitch(Number(e.target.value))}
              className="accent-[#c8a45d] w-32"
            />
          </label>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/10">
          <span className="font-mono text-xs text-[#a29e95]">Cost: 2 credits</span>
          <button type="submit" disabled={isGenerating} className="btn-gold px-6 py-2.5 text-sm">
            <Volume2 size={15} />
            <span>{isGenerating ? 'Synthesizing...' : 'Render Speech'}</span>
          </button>
        </div>
      </form>

      {isGenerating && (
        <div className="glass-card p-6">
          <SkeletonLoader variant="audio" label="Synthesizing audio..." />
        </div>
      )}

      {!isGenerating && audioUrl && (
        <div className="glass-card p-6 flex flex-wrap items-center justify-between gap-4 fade-up">
          <audio controls src={audioUrl} className="flex-1 min-w-[240px]" />
          <button
            type="button"
            onClick={() => audioBlob && downloadBlob(audioBlob, 'anajak-speech.wav')}
            className="btn-gold px-5 py-2 text-xs"
          >
            <Download size={14} />
            <span>Download WAV</span>
          </button>
        </div>
      )}

      <AuthGateModal
        open={authGateOpen}
        onClose={() => setAuthGateOpen(false)}
        actionLabel="render speech"
      />
    </StudioShell>
  );
}
