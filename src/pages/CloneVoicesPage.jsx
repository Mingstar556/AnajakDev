import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Square, Upload, Volume2 } from 'lucide-react';
import { StudioShell } from '../components/StudioShell';
import { StudioShowcaseBanner } from '../components/StudioShowcaseBanner';
import { AuthGateModal } from '../components/AuthGateModal';
import { useStudio } from '../context/StudioContext';
import { useAuth } from '../context/AuthContext';

export function CloneVoicesPage() {
  const navigate = useNavigate();
  const { clonedVoices, addClonedVoice, setSelectedVoiceId } = useStudio();
  const { user } = useAuth();

  const [voiceName, setVoiceName] = useState('');
  const [accent, setAccent] = useState('Neutral Studio');
  const [warmth, setWarmth] = useState(0.7);
  const [pitchFactor, setPitchFactor] = useState(1.0);
  const [isRecording, setIsRecording] = useState(false);
  const [audioDataUrl, setAudioDataUrl] = useState(null);
  const [authGateOpen, setAuthGateOpen] = useState(false);
  const recorderRef = useRef(null);

  const toggleRecord = async () => {
    if (isRecording && recorderRef.current) {
      recorderRef.current.stop();
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') setAudioDataUrl(reader.result);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      // Microphone permission denied or unavailable
    }
  };

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAudioDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!user) {
      setAuthGateOpen(true);
      return;
    }
    const clean = voiceName.trim() || `Voice ${clonedVoices.length + 1}`;
    const created = addClonedVoice({
      name: clean,
      accent,
      pitchFactor,
      warmth,
      audioDataUrl: audioDataUrl || undefined,
    });
    setVoiceName('');
    setAudioDataUrl(null);
    setSelectedVoiceId(created.id);
    navigate('/text-to-speech');
  };

  return (
    <StudioShell
      title="Clone Voices"
      subtitle="Record or upload a clean sample, tune warmth and pitch, and save a reusable profile."
    >
      <StudioShowcaseBanner
        variant="voice"
        accentText="Capture clean room-tone vocal reads and save reusable profiles straight to your Text to Speech roster."
      />

      <form onSubmit={handleSave} className="glass-card p-6 mb-6 flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            value={voiceName}
            onChange={(e) => setVoiceName(e.target.value)}
            placeholder="Voice profile name"
            className="px-4 py-2.5 rounded-2xl bg-[#101216] border border-white/10 focus:border-white/35 text-sm text-white outline-none"
          />
          <select
            value={accent}
            onChange={(e) => setAccent(e.target.value)}
            className="px-4 py-2.5 rounded-2xl bg-[#101216] border border-white/10 text-sm text-white outline-none"
          >
            <option>Neutral Studio</option>
            <option>Warm Narrator</option>
            <option>Crisp Documentary</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#101216] border border-white/10">
            <span className="font-mono text-xs text-[#a1a6b3]">
              Warmth {Math.round(warmth * 100)}%
            </span>
            <input
              type="range"
              min={0.2}
              max={1}
              step={0.05}
              value={warmth}
              onChange={(e) => setWarmth(Number(e.target.value))}
              className="accent-[#8429ff] w-32"
            />
          </label>

          <label className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#101216] border border-white/10">
            <span className="font-mono text-xs text-[#a1a6b3]">
              Base Pitch {pitchFactor.toFixed(2)}x
            </span>
            <input
              type="range"
              min={0.8}
              max={1.25}
              step={0.05}
              value={pitchFactor}
              onChange={(e) => setPitchFactor(Number(e.target.value))}
              className="accent-[#8429ff] w-32"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={toggleRecord}
            className={isRecording ? 'btn-gold px-5 py-2 text-xs' : 'btn-obsidian px-5 py-2 text-xs font-bold'}
          >
            {isRecording ? <Square size={14} /> : <Mic size={14} />}
            <span>{isRecording ? 'Stop Recording' : 'Record Mic'}</span>
          </button>

          <label className="btn-obsidian px-5 py-2 text-xs cursor-pointer font-bold">
            <Upload size={14} />
            <span>Upload Audio</span>
            <input type="file" accept="audio/*" onChange={handleUpload} className="hidden" />
          </label>

          {audioDataUrl && <audio controls src={audioDataUrl} className="h-9 max-w-xs" />}

          <button type="submit" className="btn-gold px-6 py-2 text-sm ml-auto">
            Save Voice Profile
          </button>
        </div>
      </form>

      {clonedVoices.length > 0 && (
        <div className="glass-card p-6">
          <h2 className="font-athletic text-lg text-white mb-4">Saved Voices</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {clonedVoices.map((v) => (
              <div
                key={v.id}
                className="p-4 rounded-2xl bg-[#101216] border border-white/10 hover:border-white/25 transition-colors flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-semibold text-white">{v.name}</div>
                  <div className="text-xs text-[#a1a6b3]">
                    {v.accent} · Pitch {Number(v.pitchFactor || 1).toFixed(2)}x
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedVoiceId(v.id);
                    navigate('/text-to-speech');
                  }}
                  className="btn-obsidian px-3.5 py-1.5 text-xs font-bold"
                >
                  <Volume2 size={13} />
                  <span>Use</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <AuthGateModal
        open={authGateOpen}
        onClose={() => setAuthGateOpen(false)}
        actionLabel="save voice profiles"
      />
    </StudioShell>
  );
}
