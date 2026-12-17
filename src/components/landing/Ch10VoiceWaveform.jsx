import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Pause, Volume2 } from 'lucide-react';

const WAVE_BARS = Array.from({ length: 40 }, (_, i) => i);
const VOICE_PROFILES = [
  { name: 'Studio Warm', speed: 2.2, amp: 0.72 },
  { name: 'Crisp Narrator', speed: 3.1, amp: 0.88 },
  { name: 'Deep Trailer', speed: 1.5, amp: 0.96 },
];

export function Ch10VoiceWaveform() {
  const sectionRef = useRef(null);
  const barsRef = useRef([]);
  const [selectedProfile, setSelectedProfile] = useState(VOICE_PROFILES[0]);
  const [playing, setPlaying] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const smoothRef = useRef({ speed: VOICE_PROFILES[0].speed, amp: VOICE_PROFILES[0].amp });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !playing || !isVisible) return;

    let rafId = 0;
    const start = performance.now();

    const animate = (now) => {
      if (document.visibilityState !== 'visible') {
        rafId = requestAnimationFrame(animate);
        return;
      }
      const t = (now - start) / 1000;
      smoothRef.current.speed += (selectedProfile.speed - smoothRef.current.speed) * 0.08;
      smoothRef.current.amp += (selectedProfile.amp - smoothRef.current.amp) * 0.08;
      const mult = smoothRef.current.speed;
      const amp = smoothRef.current.amp;

      barsRef.current.forEach((bar, i) => {
        if (!bar) return;
        const primary = Math.sin(t * mult * 2.1 + i * 0.34);
        const harmonic = Math.cos(t * mult * 1.35 - i * 0.19);
        const envelope = Math.sin((i / WAVE_BARS.length) * Math.PI);
        const scale = 0.2 + amp * (0.42 + 0.58 * Math.abs(primary * 0.65 + harmonic * 0.35)) * (0.45 + 0.55 * envelope);
        bar.style.transform = `scaleY(${scale.toFixed(3)})`;
        bar.style.opacity = (0.6 + 0.4 * Math.min(1, scale)).toFixed(2);
      });

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [playing, selectedProfile, isVisible]);

  return (
    <section
      id="ch-voice"
      ref={sectionRef}
      className="snap-start relative min-h-[100dvh] w-full flex flex-col justify-center items-center pt-[92px] pb-8 px-6 xl:px-12 overflow-hidden bg-gradient-to-b from-[#1a1524] via-[#191625] to-[#191826]"
    >
      <div className="max-w-[1260px] mx-auto w-full flex flex-col items-center text-center">
        <span className="font-mono text-xs uppercase tracking-widest text-[#e08bff]">
          CHAPTER 10 // AUDIO LAB · 48KHZ WAV
        </span>
        <h2 className="mt-2 font-bold-display uppercase text-4xl xl:text-5xl text-white">
          Your vocal roster,{' '}
          <span className="font-sunday normal-case text-[#ead191]">always in motion.</span>
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[#a1a6b3]">
          Record reference samples in Clone Voices, save reusable profiles, adjust pitch and speed in Text to Speech, and export uncompressed 48kHz WAV stems.
        </p>

        <div className="w-full mt-7 rounded-3xl bg-[#12101c]/95 border border-white/12 p-6 xl:p-8 shadow-2xl">
          <div className="flex items-center justify-between text-xs font-mono text-[#a1a6b3] mb-4">
            <span className="inline-flex items-center gap-2 text-white">
              <Volume2 size={14} className="text-[#e08bff]" />
              Profile: {selectedProfile.name}
            </span>
            <span>Pitch -12% .. +12% · Speed 0.75x .. 1.25x · 48kHz WAV</span>
          </div>

          <div className="flex items-center justify-center gap-1.5 h-44">
            {WAVE_BARS.map((barIdx) => (
              <span
                key={barIdx}
                ref={(el) => {
                  barsRef.current[barIdx] = el;
                }}
                className="w-2 xl:w-2.5 h-36 rounded-full bg-gradient-to-t from-[#8429ff] via-[#c299ff] to-[#ead191] origin-center will-change-transform"
              />
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {VOICE_PROFILES.map((profile) => (
                <button
                  key={profile.name}
                  type="button"
                  onClick={() => setSelectedProfile(profile)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    selectedProfile.name === profile.name
                      ? 'bg-[#8429ff] text-white'
                      : 'bg-white/[0.06] text-[#a1a6b3] hover:text-white'
                  }`}
                >
                  {profile.name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="btn-obsidian px-4 py-2 text-xs font-bold"
              >
                {playing ? <Pause size={13} /> : <Play size={13} />}
                <span>{playing ? 'Pause Wave' : 'Resume Wave'}</span>
              </button>
              <Link to="/text-to-speech" className="btn-gold px-4 py-2 text-xs">
                Open Speech Booth
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
