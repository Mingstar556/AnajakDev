import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CRAFT_SPECS } from './chapters';

gsap.registerPlugin(ScrollTrigger);

const PIPELINE_NODES = [
  '01 Prompt or Frame',
  '02 Camera & Lighting',
  '03 Voice & Pacing',
  '04 WebM / PNG / WAV',
];

export function Ch12CraftSpecs() {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ch12-pipeline-stroke',
        { strokeDashoffset: 1000 },
        {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 88%',
            end: 'top 22%',
            scrub: 0.5,
          },
        }
      );

      gsap.fromTo(
        '.ch12-spec-card',
        { y: 36, opacity: 0.25, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          stagger: 0.08,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 88%',
            end: 'top 22%',
            scrub: 0.5,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="ch-specs"
      ref={sectionRef}
      className="snap-start relative min-h-[100dvh] w-full flex flex-col justify-center pt-[92px] pb-8 px-6 xl:px-12 overflow-hidden bg-gradient-to-b from-[#1a1524] via-[#161724] to-[#131824]"
    >
      <div className="max-w-[1320px] mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto">
          <span className="font-slab uppercase tracking-widest text-xs text-[#7c8cff]">
            CHAPTER 12 // TECHNICAL SPECIFICATIONS
          </span>
          <h2 className="mt-2 font-bold-display uppercase text-3xl xl:text-5xl text-white">
            Built for delivery standards.
          </h2>
          <p className="mt-2 text-sm text-[#a1a6b3]">
            Honest output formats, predictable ratios, and direct browser downloads with zero desktop transcoding.
          </p>
        </div>

        {/* 4-Node Connected Pipeline Trace */}
        <div className="relative mt-7 mb-7 px-2">
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 10"
            preserveAspectRatio="none"
            className="hidden lg:block absolute left-10 right-10 top-1/2 -translate-y-1/2 h-2 w-[calc(100%-80px)]"
          >
            <line
              x1="0"
              y1="5"
              x2="1000"
              y2="5"
              stroke="#22e56b"
              strokeWidth="2"
              strokeDasharray="1000"
              className="ch12-pipeline-stroke will-change-[stroke-dashoffset]"
            />
          </svg>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 relative z-10">
            {PIPELINE_NODES.map((node) => (
              <div
                key={node}
                className="rounded-full bg-[#131824] border border-white/15 py-2.5 px-4 text-center font-mono text-xs font-bold text-white shadow-lg"
              >
                {node}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {CRAFT_SPECS.map((spec) => (
            <div key={spec.title} className="ch12-spec-card glass-card gsap-scrub-card will-change-[transform,opacity] p-5 border-white/10">
              <div className="font-mono text-2xl xl:text-3xl font-bold text-[#ead191]">
                {spec.metric}
              </div>
              <div className="mt-1 font-athletic text-lg text-white">{spec.title}</div>
              <p className="mt-1 text-xs text-[#a1a6b3] leading-relaxed">{spec.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
