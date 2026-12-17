import { useState } from 'react';
import { Download } from 'lucide-react';
import { StudioShell } from '../components/StudioShell';
import { StudioShowcaseBanner } from '../components/StudioShowcaseBanner';
import { PromptBar } from '../components/PromptBar';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { AuthGateModal } from '../components/AuthGateModal';
import { useStudio } from '../context/StudioContext';
import { useAuth } from '../context/AuthContext';
import { generateSynthSpeechWav, downloadBlob } from '../utils/canvasMedia';
import { backend } from '../services/backend';

export function TextToSpeechPage() {
  const { clonedVoices, selectedVoiceId, setSelectedVoiceId, addCreation } = useStudio();
  const { user, spendCredits, hasEnoughCredits } = useAuth();

  const [script, setScript] = useState(
    'Welcome to Anajak Studio. Direct motion, frames, and voice in one place.',
  );
  const [pitch, setPitch] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);
  const [creditNotice, setCreditNotice] = useState('');
  const [authGateOpen, setAuthGateOpen] = useState(false);

  const activeVoice = clonedVoices.find((v) => v.id === selectedVoiceId);

  const handleGenerate = async ({ model = 'Anajak Empire', modelId = 'empire', effort = 'Medium', ratio = '16:9' } = {}) => {
    if (!user) {
      setAuthGateOpen(true);
      return;
    }
    const cost = modelId === 'soldier' ? 0 : 2;
    if (cost > 0 && !hasEnoughCredits(cost)) {
      setCreditNotice('Need 2 credits for Text to Speech. Switch to Anajak Soldier (Free) or top up.');
      return;
    }
    setCreditNotice('');
    const clean = script.trim() || 'Anajak Studio voice track.';
    setIsGenerating(true);
    try {
      const effectivePitch = activeVoice ? pitch * (activeVoice.pitchFactor || 1) : pitch;
      await backend.submitGeneration({
        tool: 'text-to-speech',
        script: clean,
        pitch: effectivePitch,
        model,
        effort,
        ratio,
      });

      const wav = generateSynthSpeechWav(clean, effectivePitch);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      setAudioBlob(wav);
      setAudioUrl(URL.createObjectURL(wav));
      if (cost > 0) spendCredits(cost);

      addCreation({
        tool: 'text-to-speech',
        prompt: clean.slice(0, 60),
        meta: `${model} · ${effort} · ${activeVoice ? activeVoice.name : 'Studio Voice'}`,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <StudioShell
      title="Text to Speech"
      subtitle="Select a voice profile, tune pitch, and export uncompressed 48kHz WAV audio."
    >
      <StudioShowcaseBanner
        variant="speech"
        accentText="Enter script lines below, select any Anajak model tier, adjust pitch, and download crisp WAV."
      />

      <div className="mb-5">
        <PromptBar
          value={script}
          onChange={setScript}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          placeholder="Enter your voiceover script..."
        />
      </div>

      <div className="glass-card p-5 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <select
          value={selectedVoiceId || ''}
          onChange={(e) => setSelectedVoiceId(e.target.value || null)}
          aria-label="Select voice profile"
          className="px-4 py-2.5 rounded-2xl bg-[#101216] border border-white/10 text-sm text-white outline-none"
        >
          <option value="">Studio Voice (Default)</option>
          {clonedVoices.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name} ({v.accent})
            </option>
          ))}
        </select>

        <label className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#101216] border border-white/10">
          <span className="font-mono text-xs text-[#a1a6b3]">
            Pitch {pitch.toFixed(2)}x
          </span>
          <input
            type="range"
            min={0.75}
            max={1.35}
            step={0.05}
            value={pitch}
            onChange={(e) => setPitch(Number(e.target.value))}
            className="accent-[#8429ff] w-32"
          />
        </label>
      </div>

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
