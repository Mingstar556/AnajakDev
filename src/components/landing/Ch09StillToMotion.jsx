import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { DEPTH_CARDS } from './chapters';

gsap.registerPlugin(ScrollTrigger);

export function Ch09StillToMotion() {
  const sectionRef = useRef(null);
  const [motionState, setMotionState] = useState('drift');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ch09-depth-card',
        { rotateY: -10, y: 40 },
        {
          rotateY: 8,
          y: -30,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.5,
          },
        }
      );

      gsap.fromTo(
        '.ch09-layer-fg',
        { x: -16, y: 14 },
        {
          x: 18,
          y: -16,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.5,
          },
        }
      );

      gsap.fromTo(
        '.ch09-layer-bg',
        { x: 14, y: -10, scale: 1.08 },
        {
          x: -14,
          y: 10,
          scale: 1,
          force3D: true,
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

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (motionState !== 'drift') return;

    const ctx = gsap.context(() => {
      gsap.to('.ch09-fg-drift', {
        x: 8,
        y: -6,
        rotate: 2.5,
        duration: 5.5,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        force3D: true,
        stagger: 0.45,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [motionState]);

  return (
    <section
      id="ch-animate"
      ref={sectionRef}
      className="snap-start relative min-h-[100dvh] w-full flex flex-col justify-center pt-[92px] pb-8 px-6 xl:px-12 overflow-hidden bg-gradient-to-b from-[#1b1714] via-[#1a161d] to-[#1a1524]"
    >
      <div className="max-w-[1320px] mx-auto w-full">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#e08bff]">
              CHAPTER 09 // PHOTO TO VIDEO
            </span>
            <h2 className="mt-1 font-bold-display uppercase text-4xl xl:text-5xl text-white leading-[0.95]">
              Your sharpest still,{' '}
              <span className="font-sunday normal-case text-[#ead191]">already in motion.</span>
            </h2>
          </div>

          <div className="inline-flex p-1 rounded-full bg-white/[0.06] border border-white/10">
            {[
              { id: 'static', label: 'STATIC FRAME' },
              { id: 'drift', label: 'LIVE DRIFT WEBM' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMotionState(tab.id)}
                className={`px-4 py-1.5 rounded-full font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                  motionState === tab.id ? 'bg-white text-[#141519]' : 'text-[#a1a6b3] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEPTH_CARDS.map((card) => (
            <Link
              key={card.title}
              to="/photo-to-video"
              className="ch09-depth-card group aspect-[4/5] max-h-[410px] rounded-3xl bg-[#12101a] border border-white/12 p-5 perspective-stage relative overflow-hidden flex flex-col justify-between shadow-2xl"
            >
              <div className={`ch09-layer-bg absolute inset-0 bg-gradient-to-br ${card.bgGrad} opacity-90`} />
              <div
                className={`absolute inset-8 rounded-2xl ${card.midColor} blur-2xl transition-transform duration-700 ${
                  motionState === 'drift' ? 'scale-110' : 'scale-95'
                }`}
              />
              <div className="ch09-layer-fg relative z-10 my-auto mx-auto will-change-transform">
                <div
                  className={`ch09-fg-drift w-28 h-28 rounded-3xl bg-gradient-to-br ${card.fgGrad} border border-white/30 shadow-2xl grid place-items-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    motionState === 'drift' ? 'group-hover:scale-110' : 'rotate-0'
                  }`}
                >
                  <span className="font-mono text-xs font-bold text-[#101216]">Z-2 FG</span>
                </div>
              </div>

              <div className="relative z-20 flex items-center justify-between pt-2">
                <div>
                  <span className="font-mono text-[10px] text-[#ead191] uppercase">
                    {motionState === 'drift' ? 'MOTION ACTIVE' : 'STILL LOCKED'}
                  </span>
                  <div className="font-athletic text-xl text-white">{card.title}</div>
                </div>
                <ArrowUpRight size={18} className="text-white/75 group-hover:text-white transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
