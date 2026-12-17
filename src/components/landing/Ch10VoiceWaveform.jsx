import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, Pause, Volume2 } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const WAVE_BARS = Array.from({ length: 40 }, (_, i) => i);
const VOICE_PROFILES = ['Studio Warm', 'Crisp Narrator', 'Deep Trailer'];

export function Ch10VoiceWaveform() {
  const sectionRef = useRef(null);
  const [selectedProfile, setSelectedProfile] = useState(VOICE_PROFILES[0]);
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ch10-wave-bar',
        { scaleY: (i) => 0.22 + 0.35 * Math.abs(Math.sin(i * 0.45)) },
        {
          scaleY: (i) => 0.3 + 0.7 * Math.abs(Math.cos(i * 0.45 + 1.2)),
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.5,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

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
          <span className="font-sunday normal-case text-[#ead191]">mastered cleanly.</span>
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[#a1a6b3]">
          Record reference samples in Clone Voices, save reusable profiles, adjust pitch and speed in Text to Speech, and export uncompressed 48kHz WAV stems.
        </p>

        <div className="w-full mt-7 rounded-3xl bg-[#12101c]/95 border border-white/12 p-6 xl:p-8 shadow-2xl">
          <div className="flex items-center justify-between text-xs font-mono text-[#a1a6b3] mb-4">
            <span className="inline-flex items-center gap-2 text-white">
              <Volume2 size={14} className="text-[#e08bff]" />
              Profile: {selectedProfile}
            </span>
            <span>Pitch -12% .. +12% · Speed 0.75x .. 1.25x · 48kHz WAV</span>
          </div>

          <div className="flex items-center justify-center gap-1.5 h-44">
            {WAVE_BARS.map((barIdx) => (
              <span
                key={barIdx}
                className={`ch10-wave-bar w-2 xl:w-2.5 h-36 rounded-full bg-gradient-to-t from-[#8429ff] via-[#c299ff] to-[#ead191] origin-center ${
                  pulsing ? 'animate-pulse' : ''
                }`}
              />
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {VOICE_PROFILES.map((profile) => (
                <button
                  key={profile}
                  type="button"
                  onClick={() => setSelectedProfile(profile)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    selectedProfile === profile
                      ? 'bg-[#8429ff] text-white'
                      : 'bg-white/[0.06] text-[#a1a6b3] hover:text-white'
                  }`}
                >
                  {profile}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setPulsing((p) => !p)}
                className="btn-obsidian px-4 py-2 text-xs font-bold"
              >
                {pulsing ? <Pause size={13} /> : <Play size={13} />}
                <span>{pulsing ? 'Stop Pulse' : 'Preview Cadence'}</span>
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
