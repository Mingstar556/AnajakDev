import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { LIGHTING_PASSES } from './chapters';

gsap.registerPlugin(ScrollTrigger);

export function Ch08LightingFanOut() {
  const sectionRef = useRef(null);
  const [selectedPass, setSelectedPass] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ch08-fan-card',
        {
          x: (i) => [170, 55, -55, -170][i],
          rotate: (i) => [-8, -3, 3, 8][i],
          scale: 0.88,
          opacity: 0.45,
        },
        {
          x: 0,
          rotate: 0,
          scale: 1,
          opacity: 1,
          stagger: 0.04,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 90%',
            end: 'top 25%',
            scrub: 0.5,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="ch-lighting"
      ref={sectionRef}
      className="snap-start relative min-h-[100dvh] w-full flex flex-col justify-center pt-[92px] pb-8 px-6 xl:px-12 overflow-hidden bg-gradient-to-b from-[#171a21] via-[#19181b] to-[#1b1714]"
    >
      <div className="max-w-[1320px] mx-auto w-full flex flex-col items-center">
        <div className="text-center max-w-2xl">
          <span className="font-roasting text-xl text-[#ffd41f]">
            four lighting setups per prompt
          </span>
          <h2 className="mt-1 font-bold-display uppercase text-4xl xl:text-5xl text-white">
            4-Up Studio Contact Sheet
          </h2>
          <p className="mt-2 text-sm text-[#a1a6b3]">
            Compare key light falloff side-by-side — export lossless PNGs or send any winning frame straight to motion.
          </p>
        </div>

        <div className="mt-7 w-full grid grid-cols-2 lg:grid-cols-4 gap-5">
          {LIGHTING_PASSES.map((pass, idx) => {
            const active = selectedPass === idx;
            return (
              <div key={pass.code} className="ch08-fan-card will-change-[transform,opacity]">
                <button
                  type="button"
                  onClick={() => setSelectedPass(idx)}
                  className={`w-full h-full group relative aspect-[3/4] max-h-[395px] rounded-3xl border p-5 flex flex-col justify-between text-left transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer bg-gradient-to-br ${pass.grad} ${
                    active
                      ? 'border-white shadow-[0_26px_65px_-14px_rgba(0,0,0,0.85)] -translate-y-2'
                      : 'border-white/15 hover:border-white/45 hover:-translate-y-1'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className="font-mono text-[10px] font-bold px-2.5 py-1 rounded-full bg-black/55"
                      style={{ color: pass.accent }}
                    >
                      {pass.code}
                    </span>
                    {active && (
                      <span className="font-mono text-[10px] text-white bg-black/60 px-2 py-0.5 rounded-full">
                        Selected
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="font-athletic text-lg xl:text-xl text-white tracking-wide">
                      {pass.title}
                    </div>
                    <p className="mt-1 text-xs text-white/75 leading-snug">{pass.note}</p>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center gap-3">
          <Link to="/text-to-photo" className="btn-gold px-6 py-2.5 text-xs">
            Open Text to Photo <ArrowUpRight size={14} />
          </Link>
          <Link to="/photo-to-video" className="btn-obsidian px-5 py-2.5 text-xs font-bold">
            Send Frame to Motion
          </Link>
        </div>
      </div>
    </section>
  );
}
