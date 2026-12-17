import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mic,
  Square,
  Upload,
  Volume2,
  Play,
  Pause,
  Trash2,
  CheckCircle2,
  Search,
  SlidersHorizontal,
  ChevronDown,
  X,
  Plus,
} from 'lucide-react';
import { StudioShell } from '../components/StudioShell';
import { AuthGateModal } from '../components/AuthGateModal';
import { useStudio } from '../context/StudioContext';
import { useAuth } from '../context/AuthContext';
import { generateSynthSpeechWav } from '../utils/canvasMedia';

const PRESET_TAGS = ['Narration', 'Ads', 'Character', 'Podcast', 'Deep', 'Warm', 'Crisp'];
const ACCENT_OPTIONS = ['Neutral Studio', 'Warm Narrator', 'Crisp Documentary', 'British', 'Conversational'];
const MAX_SAMPLES = 5;
const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
const ALLOWED_AUDIO_EXT = /\.(wav|mp3|m4a|webm|ogg)$/i;

function formatDuration(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function CloneVoicesPage() {
  const navigate = useNavigate();
  const { clonedVoices, addClonedVoice, removeClonedVoice, setSelectedVoiceId } = useStudio();
  const { user, spendCredits, hasEnoughCredits } = useAuth();

  const [sampleTab, setSampleTab] = useState('upload');
  const [samples, setSamples] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const [voiceName, setVoiceName] = useState('');
  const [description, setDescription] = useState('');
  const [accent, setAccent] = useState(ACCENT_OPTIONS[0]);
  const [tags, setTags] = useState(['Narration']);
  const [customTag, setCustomTag] = useState('');
  const [tuningOpen, setTuningOpen] = useState(false);
  const [warmth, setWarmth] = useState(0.7);
  const [pitchFactor, setPitchFactor] = useState(1.0);
  const [consentChecked, setConsentChecked] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [vuLevels, setVuLevels] = useState(() => Array(16).fill(12));
  const [micError, setMicError] = useState('');

  const [playingSampleId, setPlayingSampleId] = useState(null);
  const [playingVoiceId, setPlayingVoiceId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [creditNotice, setCreditNotice] = useState('');
  const [authGateOpen, setAuthGateOpen] = useState(false);

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const rafRef = useRef(0);
  const timerRef = useRef(null);
  const playerRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close?.().catch(() => {});
      playerRef.current?.pause();
    };
  }, []);

  const totalDurationSec = useMemo(
    () => samples.reduce((acc, s) => acc + (s.duration || 0), 0),
    [samples],
  );

  const qualityInfo = useMemo(() => {
    if (totalDurationSec >= 30) {
      return {
        label: 'Studio Optimal (30s+)',
        color: 'text-[#22e56b] border-[#22e56b]/40 bg-[#22e56b]/12',
      };
    }
    if (totalDurationSec >= 10) {
      return {
        label: 'Good (10–30s)',
        color: 'text-[#7c8cff] border-[#7c8cff]/40 bg-[#7c8cff]/12',
      };
    }
    return {
      label: 'Needs More Audio (<10s)',
      color: 'text-[#ead191] border-[#ead191]/40 bg-[#ead191]/12',
    };
  }, [totalDurationSec]);

  const stopMicMeter = () => {
    cancelAnimationFrame(rafRef.current);
    clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    audioCtxRef.current?.close?.().catch(() => {});
    audioCtxRef.current = null;
    setVuLevels(Array(16).fill(12));
  };

  const addSampleFile = (file, fallbackDuration = 0) => {
    if (samples.length >= MAX_SAMPLES) {
      setUploadError(`Maximum ${MAX_SAMPLES} samples per voice clone.`);
      return;
    }
    const isAudioMime = file.type?.startsWith('audio/');
    if (!isAudioMime && !ALLOWED_AUDIO_EXT.test(file.name)) {
      setUploadError('Please upload WAV, MP3, M4A, or WebM audio.');
      return;
    }
    if (file.size > MAX_AUDIO_BYTES) {
      setUploadError('Each audio file must be 10 MB or smaller.');
      return;
    }
    setUploadError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const dataUrl = reader.result;
      const probe = new Audio(dataUrl);
      const finalize = (dur) => {
        setSamples((prev) => [
          ...prev,
          {
            id: `smp_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            name: file.name,
            sizeKb: Math.max(1, Math.round(file.size / 1024)),
            duration: Number.isFinite(dur) && dur > 0 ? dur : fallbackDuration || 12,
            url: dataUrl,
          },
        ]);
      };
      probe.onloadedmetadata = () => finalize(probe.duration);
      probe.onerror = () => finalize(fallbackDuration || 12);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInput = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    files.forEach((f) => addSampleFile(f));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files || []);
    files.forEach((f) => addSampleFile(f));
  };

  const toggleRecord = async () => {
    if (isRecording && recorderRef.current) {
      recorderRef.current.stop();
      setIsRecording(false);
      stopMicMeter();
      return;
    }
    setMicError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);

        const tickMeter = () => {
          analyser.getByteFrequencyData(data);
          const next = Array.from({ length: 16 }, (_, idx) => {
            const val = data[idx % data.length] || 0;
            return Math.max(12, Math.min(100, Math.round((val / 255) * 100)));
          });
          setVuLevels(next);
          rafRef.current = requestAnimationFrame(tickMeter);
        };
        rafRef.current = requestAnimationFrame(tickMeter);
      }

      const recorder = new MediaRecorder(stream);
      const chunks = [];
      const startedAt = Date.now();
      setRecordSeconds(0);
      clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setRecordSeconds(Math.floor((Date.now() - startedAt) / 1000));
      }, 250);

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const elapsed = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const file = new File([blob], `Mic Take ${samples.length + 1}.webm`, {
          type: 'audio/webm',
        });
        addSampleFile(file, elapsed);
        stopMicMeter();
      };

      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setMicError('Microphone access denied or unavailable in this browser.');
      stopMicMeter();
    }
  };

  const togglePlayAudio = (id, src, type) => {
    const activeId = type === 'sample' ? playingSampleId : playingVoiceId;
    if (activeId === id) {
      playerRef.current?.pause();
      setPlayingSampleId(null);
      setPlayingVoiceId(null);
      return;
    }

    playerRef.current?.pause();
    const audio = new Audio(src);
    playerRef.current = audio;
    audio.onended = () => {
      setPlayingSampleId(null);
      setPlayingVoiceId(null);
    };
    audio.play().catch(() => {});
    if (type === 'sample') {
      setPlayingVoiceId(null);
      setPlayingSampleId(id);
    } else {
      setPlayingSampleId(null);
      setPlayingVoiceId(id);
    }
  };

  const toggleTag = (tag) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : prev.length < 6 ? [...prev, tag] : prev,
    );
  };

  const handleAddCustomTag = (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const clean = customTag.trim();
    if (!clean || tags.includes(clean) || tags.length >= 6) return;
    setTags((prev) => [...prev, clean]);
    setCustomTag('');
  };

  const canCreate = Boolean(voiceName.trim()) && samples.length > 0 && consentChecked;

  const handleSave = (e) => {
    e.preventDefault();
    if (!user) {
      setAuthGateOpen(true);
      return;
    }
    if (!hasEnoughCredits(6)) {
      setCreditNotice('Clone Voices requires 6 credits. Top up or upgrade to Pro ($19/mo).');
      return;
    }
    setCreditNotice('');
    spendCredits(6);

    const created = addClonedVoice({
      name: voiceName.trim(),
      description: description.trim(),
      accent,
      tags,
      qualityLabel: qualityInfo.label,
      sampleCount: samples.length,
      pitchFactor,
      warmth,
      audioDataUrl: samples[0]?.url || undefined,
    });
    setVoiceName('');
    setDescription('');
    setSamples([]);
    setConsentChecked(false);
    setSelectedVoiceId(created.id);
  };

  const filteredVoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return clonedVoices;
    return clonedVoices.filter(
      (v) =>
        v.name?.toLowerCase().includes(q) ||
        v.accent?.toLowerCase().includes(q) ||
        (v.tags || []).some((t) => t.toLowerCase().includes(q)),
    );
  }, [clonedVoices, searchQuery]);

  return (
    <StudioShell
      title="Clone Voices"
      subtitle="Turn a 10-second mic check into a reusable studio narrator—never re-record retakes for ads, reels, or demos."
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)] gap-6 items-start">
        {/* Left Column: ElevenLabs-Style Voice Clone Workbench */}
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          {/* Card 1: Sample Acquisition + Quality Meter */}
          <div className="glass-card p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-athletic text-lg text-white">1. Voice Samples</h2>
                <p className="text-xs text-[#a1a6b3]">
                  Upload clean recordings or record directly from your mic.
                </p>
              </div>

              <div className="inline-flex p-1 rounded-full bg-[#101216] border border-white/10">
                {[
                  { id: 'upload', label: 'Upload Samples' },
                  { id: 'record', label: 'Record Mic' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSampleTab(t.id)}
                    className={`min-h-[36px] px-3.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      sampleTab === t.id ? 'bg-white text-[#141519]' : 'text-[#a1a6b3] hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {sampleTab === 'upload' ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? 'border-[#ead191] bg-[#ead191]/10'
                    : 'border-white/20 hover:border-[#ead191]/60 bg-[#101216]/70'
                }`}
              >
                <Upload size={22} className="mx-auto text-[#ead191] mb-2" />
                <div className="text-sm font-semibold text-white">
                  Drop audio files here, or click to browse
                </div>
                <div className="mt-1 text-xs text-[#a1a6b3]">
                  WAV, MP3, M4A, or WebM · Up to {MAX_SAMPLES} samples (10 MB max each)
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  multiple
                  onChange={handleFileInput}
                  className="hidden"
                />
              </div>
            ) : (
              <div className="rounded-2xl bg-[#101216] border border-white/10 p-5 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {isRecording && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#ff4f5e]/20 border border-[#ff4f5e]/50 font-mono text-[10px] font-bold text-[#ff4f5e]">
                        <span className="w-2 h-2 rounded-full bg-[#ff4f5e] animate-pulse" />
                        REC
                      </span>
                    )}
                    <span className="font-mono text-sm font-bold text-white">
                      {formatDuration(recordSeconds)}
                    </span>
                    <span className="font-mono text-[11px] text-[#707584]">
                      / 00:30 optimal
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={toggleRecord}
                    className={`min-h-[44px] px-5 py-2 text-xs font-bold ${
                      isRecording ? 'btn-gold' : 'btn-obsidian border-white/20'
                    }`}
                  >
                    {isRecording ? <Square size={14} /> : <Mic size={14} className="text-[#ead191]" />}
                    <span>{isRecording ? 'Stop & Add Take' : 'Start Recording'}</span>
                  </button>
                </div>

                {/* Live VU Level Bars */}
                <div className="h-12 flex items-end justify-between gap-1 px-2 py-2 rounded-xl bg-black/40 border border-white/[0.06]">
                  {vuLevels.map((lvl, idx) => (
                    <span
                      key={idx}
                      className="flex-1 rounded-full bg-gradient-to-t from-[#8429ff] to-[#ead191] transition-[height] duration-75"
                      style={{ height: `${lvl}%` }}
                    />
                  ))}
                </div>

                <p className="text-xs text-[#a1a6b3] leading-relaxed">
                  Read aloud for best lock:{' '}
                  <span className="text-white italic">
                    &ldquo;Welcome to our newest release—built for speed, precision, and studio-grade control.&rdquo;
                  </span>
                </p>

                {micError && (
                  <p className="text-xs text-[#ff6b78]" role="alert">
                    {micError}
                  </p>
                )}
              </div>
            )}

            {uploadError && (
              <p className="text-xs text-[#ff6b78]" role="alert">
                {uploadError}
              </p>
            )}

            {/* Sample Queue */}
            {samples.length > 0 && (
              <div className="flex flex-col gap-2">
                {samples.map((smp) => {
                  const playing = playingSampleId === smp.id;
                  return (
                    <div
                      key={smp.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#101216] border border-white/10"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => togglePlayAudio(smp.id, smp.url, 'sample')}
                          aria-label={playing ? 'Pause sample' : 'Play sample'}
                          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white text-white hover:text-[#141519] grid place-items-center transition-colors shrink-0 cursor-pointer"
                        >
                          {playing ? <Pause size={14} /> : <Play size={14} />}
                        </button>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {smp.name}
                          </div>
                          <div className="font-mono text-[10px] text-[#a1a6b3]">
                            {formatDuration(smp.duration)} · {smp.sizeKb} KB
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSamples((prev) => prev.filter((x) => x.id !== smp.id))}
                        aria-label={`Remove ${smp.name}`}
                        className="w-9 h-9 rounded-full hover:bg-white/10 text-[#a1a6b3] hover:text-white grid place-items-center shrink-0 cursor-pointer"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Quality Indicator & Tips */}
            <div className="pt-2 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
              <span className={`px-3 py-1 rounded-full border font-mono text-[11px] font-bold ${qualityInfo.color}`}>
                {qualityInfo.label}
              </span>
              <span className="font-mono text-[11px] text-[#707584]">
                Quiet room · No music · 15–20cm from mic
              </span>
            </div>
          </div>

          {/* Card 2: Voice Identity, Labels & Tuning */}
          <div className="glass-card p-5 sm:p-6 flex flex-col gap-4">
            <h2 className="font-athletic text-lg text-white">2. Identity &amp; Labels</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                maxLength={60}
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value)}
                placeholder="Voice name (e.g. Studio Narrator)"
                aria-label="Voice name"
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#101216] border border-white/10 focus:border-white/35 text-base sm:text-sm text-white outline-none"
              />
              <select
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                aria-label="Accent style"
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#101216] border border-white/10 text-base sm:text-sm text-white outline-none"
              >
                {ACCENT_OPTIONS.map((opt) => (
                  <option key={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <input
              type="text"
              maxLength={140}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description (e.g. Calm baritone for product launches)"
              aria-label="Voice description"
              className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#101216] border border-white/10 focus:border-white/35 text-base sm:text-sm text-white outline-none"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              {PRESET_TAGS.map((tag) => {
                const active = tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTag(tag)}
                    className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#8429ff]/25 border-[#8429ff] text-white'
                        : 'bg-white/[0.04] border-white/10 text-[#a1a6b3] hover:text-white'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}

              <div className="inline-flex items-center rounded-full bg-[#101216] border border-white/10 px-2.5">
                <Plus size={12} className="text-[#707584]" />
                <input
                  type="text"
                  maxLength={20}
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  onKeyDown={handleAddCustomTag}
                  placeholder="Add tag + Enter"
                  aria-label="Add custom voice tag"
                  className="w-28 bg-transparent py-1.5 px-1.5 text-xs text-white placeholder-[#707584] outline-none"
                />
              </div>
            </div>

            {/* Collapsible Advanced Tuning */}
            <div>
              <button
                type="button"
                onClick={() => setTuningOpen((o) => !o)}
                aria-expanded={tuningOpen}
                className="inline-flex items-center gap-2 text-xs font-mono text-[#a1a6b3] hover:text-white transition-colors cursor-pointer"
              >
                <SlidersHorizontal size={13} className="text-[#ead191]" />
                <span>Advanced Voice Tuning</span>
                <ChevronDown
                  size={13}
                  className={`transition-transform duration-200 ${tuningOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {tuningOpen && (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 pop-open">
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
                      className="accent-[#8429ff] w-28"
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
                      className="accent-[#8429ff] w-28"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Card 3: Consent & Create */}
          <div className="glass-card p-5 sm:p-6 flex flex-col gap-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#8429ff] shrink-0"
              />
              <span className="text-xs text-[#a1a6b3] leading-relaxed">
                I confirm I have the speaker&apos;s explicit permission and legal rights to clone this voice for audio generation.
              </span>
            </label>

            {creditNotice && (
              <div className="rounded-xl bg-[#ead191]/10 border border-[#ead191]/35 px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-[#ead191]">
                <span>{creditNotice}</span>
                <Link to="/credits" className="font-bold underline">
                  Top up →
                </Link>
              </div>
            )}

            <button
              type="submit"
              disabled={!canCreate}
              className="btn-gold w-full min-h-[46px] py-2.5 text-sm"
            >
              <CheckCircle2 size={15} />
              <span>Create Voice Clone · 6 cr</span>
            </button>
          </div>
        </form>

        {/* Right Column: Saved Voices Library with Inline Audio Preview */}
        <div className="glass-card p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-athletic text-lg text-white">Voice Library</h2>
              <p className="text-xs text-[#a1a6b3]">
                {clonedVoices.length} saved {clonedVoices.length === 1 ? 'profile' : 'profiles'}
              </p>
            </div>
            {clonedVoices.length >= 1 && (
              <span className="font-mono text-[10px] px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[#ead191]">
                Pro: 10 slots
              </span>
            )}
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#707584]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter voices or tags..."
              aria-label="Filter saved voices"
              className="w-full min-h-[44px] pl-9 pr-4 py-2 rounded-2xl bg-[#101216] border border-white/10 focus:border-white/30 text-base sm:text-xs text-white outline-none"
            />
          </div>

          {filteredVoices.length === 0 ? (
            <div className="rounded-2xl bg-[#101216] border border-dashed border-white/12 p-6 text-center">
              <Volume2 size={22} className="mx-auto text-[#707584] mb-2" />
              <div className="text-sm font-semibold text-white">
                {clonedVoices.length === 0 ? 'No custom voices saved yet' : 'No matching voices'}
              </div>
              <p className="mt-1 text-xs text-[#a1a6b3]">
                {clonedVoices.length === 0
                  ? 'Upload or record a 10-second sample on the left to unlock 1-click narration in Text to Speech.'
                  : 'Try another search term or clear your filter.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredVoices.map((v) => {
                const isPlaying = playingVoiceId === v.id;
                const previewSrc =
                  v.audioDataUrl ||
                  generateSynthSpeechWav(`Previewing ${v.name}`, Number(v.pitchFactor || 1), 1.0);
                const visibleTags = (v.tags || []).slice(0, 3);
                const extraTags = (v.tags || []).length - visibleTags.length;

                return (
                  <div
                    key={v.id}
                    className="p-4 rounded-2xl bg-[#101216] border border-white/10 hover:border-white/25 transition-colors flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => togglePlayAudio(v.id, previewSrc, 'voice')}
                          aria-label={isPlaying ? `Pause ${v.name}` : `Preview ${v.name}`}
                          className={`w-10 h-10 rounded-full grid place-items-center shrink-0 transition-colors cursor-pointer ${
                            isPlaying
                              ? 'bg-[#ead191] text-[#141519]'
                              : 'bg-white/10 text-white hover:bg-white hover:text-[#141519]'
                          }`}
                        >
                          {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                        </button>

                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate">{v.name}</div>
                          <div className="text-[11px] text-[#a1a6b3]">
                            {v.accent} · Pitch {Number(v.pitchFactor || 1).toFixed(2)}x
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeClonedVoice(v.id)}
                        aria-label={`Delete ${v.name}`}
                        className="w-9 h-9 rounded-full hover:bg-white/10 text-[#707584] hover:text-[#ff6b78] grid place-items-center shrink-0 transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {visibleTags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {visibleTags.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded-full bg-white/[0.06] text-[10px] font-mono text-[#d0d4e0]"
                          >
                            {t}
                          </span>
                        ))}
                        {extraTags > 0 && (
                          <span className="font-mono text-[10px] text-[#707584]">+{extraTags}</span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                      <span className="font-mono text-[10px] text-[#707584]">
                        {v.qualityLabel || 'Saved Profile'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVoiceId(v.id);
                          navigate('/text-to-speech');
                        }}
                        className="btn-obsidian min-h-[36px] px-3.5 py-1 text-xs font-bold"
                      >
                        <Volume2 size={13} className="text-[#ead191]" />
                        <span>Use in TTS</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <AuthGateModal
        open={authGateOpen}
        onClose={() => setAuthGateOpen(false)}
        actionLabel="clone voices"
      />
    </StudioShell>
  );
}
