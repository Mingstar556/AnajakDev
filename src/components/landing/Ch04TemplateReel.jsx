import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TemplateStrip } from '../TemplateStrip';

gsap.registerPlugin(ScrollTrigger);

export function Ch04TemplateReel({ onSelect }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ch04-reel-shell',
        { scale: 0.94, y: 18, opacity: 0.6 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 92%',
            end: 'top 30%',
            scrub: 0.5,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="ch-reel"
      ref={sectionRef}
      className="snap-start relative min-h-[100dvh] w-full flex flex-col justify-center pt-[102px] pb-6 overflow-hidden bg-gradient-to-b from-[#131824] via-[#14161e] to-[#141519]"
    >
      <div className="ch04-reel-shell w-full will-change-[transform,opacity]">
        <div className="max-w-3xl mx-auto text-center px-4 mb-2">
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#22e56b]">
            CHAPTER 04 // PRODUCTION PRESETS
          </span>
          <h2 className="mt-1 font-bold-display uppercase tracking-wide text-4xl xl:text-5xl text-white">
            Start from a working camera setup.
          </h2>
          <p className="mt-1.5 text-sm text-[#a1a6b3]">
            5 presets span the studio viewport — the 3rd center preset stays crystal sharp while outer pairs blur softly.
          </p>
        </div>

        <TemplateStrip onSelect={onSelect} />
      </div>
    </section>
  );
}
