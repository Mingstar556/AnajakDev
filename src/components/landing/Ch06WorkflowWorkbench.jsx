import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Sliders } from 'lucide-react';
import { STACKED_STEPS } from './chapters';

gsap.registerPlugin(ScrollTrigger);

const WORKBENCH_MODES = [
  { label: 'Text to Video', to: '/text-to-video' },
  { label: 'Text to Photo', to: '/text-to-photo' },
  { label: 'Photo to Video', to: '/photo-to-video' },
  { label: 'Clone Voices', to: '/clone-voices' },
  { label: 'Text to Speech', to: '/text-to-speech' },
];

export function Ch06WorkflowWorkbench() {
  const sectionRef = useRef(null);
  const [selectedMode, setSelectedMode] = useState(WORKBENCH_MODES[0]);
  const [ratio, setRatio] = useState('16:9');
  const [camera, setCamera] = useState('Orbit');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ch06-step-card',
        { y: 60, opacity: 0.35, rotate: (i) => (i % 2 === 0 ? -7 : 7) },
        {
          y: 0,
          opacity: 1,
          rotate: (i) => [-2, 1, -1, 2][i],
          stagger: 0.1,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 88%',
            end: 'top 35%',
            scrub: 0.5,
          },
        }
      );

      gsap.fromTo(
        '.ch06-workbench',
        { y: 50, scale: 0.96, opacity: 0.45 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 88%',
            end: 'top 35%',
            scrub: 0.5,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="ch-workflow"
      ref={sectionRef}
      className="snap-start relative min-h-[100dvh] w-full flex flex-col justify-center pt-[92px] pb-8 px-6 xl:px-12 overflow-hidden bg-gradient-to-b from-[#0f1714] via-[#121c18] to-[#141a18]"
    >
      <div className="max-w-[1320px] mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-6">
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#22e56b]">
            CHAPTER 06 // THE WORKBENCH
          </span>
          <h2 className="mt-1 font-bold-display uppercase tracking-wide text-3xl xl:text-5xl text-white leading-[0.98]">
            Four disciplines.{' '}
            <span className="font-sunday normal-case text-[#22e56b]">One linear cut.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[380px_minmax(0,1fr)] xl:grid-cols-[410px_minmax(0,1fr)] gap-7 items-center">
          <div className="flex flex-col gap-2.5">
            {STACKED_STEPS.map((step) => (
              <div key={step.num} className={`ch06-step-card ${step.tilt} will-change-[transform,opacity]`}>
                <div className={`${step.bg} text-[#101216] rounded-2xl p-4 shadow-xl border border-black/15 flex items-center gap-4 hover:-translate-y-1 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]`}>
                  <span className="font-bold-display text-5xl leading-none shrink-0 tracking-tighter">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="font-athletic text-base leading-tight">{step.title}</h3>
                    <p className="mt-0.5 text-xs font-semibold text-[#101216]/85 leading-snug">
                      {step.body}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="ch06-workbench glass-card gsap-scrub-card will-change-[transform,opacity] p-5 xl:p-6 border-white/15 bg-[#16191e]/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]">
            <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-white/10">
              <div className="flex flex-wrap items-center gap-1">
                {WORKBENCH_MODES.map((m) => (
                  <button
                    key={m.label}
                    type="button"
                    onClick={() => setSelectedMode(m)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      selectedMode.label === m.label
                        ? 'bg-white text-[#141519]'
                        : 'bg-white/[0.05] text-[#a1a6b3] hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <Link to={selectedMode.to} className="btn-gold px-3.5 py-1.5 text-[11px] shrink-0 whitespace-nowrap">
                Open Studio <ArrowUpRight size={12} />
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-[190px_minmax(0,1fr)] gap-4">
              <div className="rounded-2xl bg-[#101216] border border-white/10 p-3.5 flex flex-col gap-3">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#707584] mb-1.5">
                    Camera Rig
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {['Push In', 'Orbit', 'Pan Right'].map((rig) => (
                      <button
                        key={rig}
                        type="button"
                        onClick={() => setCamera(rig)}
                        className={`px-3 py-1.5 rounded-xl text-left text-xs font-bold transition-colors cursor-pointer flex items-center justify-between ${
                          camera === rig
                            ? 'bg-[#8429ff]/25 text-white border border-[#8429ff]/60'
                            : 'bg-white/[0.04] text-[#a1a6b3] hover:text-white'
                        }`}
                      >
                        <span>{rig}</span>
                        <Sliders size={11} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#707584] mb-1.5">
                    Aspect Ratio
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px]">
                    {['16:9', '1:1', '9:16'].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRatio(r)}
                        className={`py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                          ratio === r
                            ? 'bg-white text-[#141519]'
                            : 'bg-white/[0.05] text-[#a1a6b3] hover:text-white'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div className="rounded-2xl bg-[#101216] border border-white/10 p-3.5 flex items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm text-[#d0d4e0] truncate">
                    <span className="text-[#22e56b] font-semibold">{selectedMode.label}</span> · {ratio} · {camera}
                  </div>
                  <Link
                    to={selectedMode.to}
                    className="shrink-0 px-3.5 py-2 rounded-xl bg-[#8429ff] text-white text-xs font-bold hover:brightness-110 transition-all whitespace-nowrap"
                  >
                    Render Preview
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'take-gold', grad: 'linear-gradient(135deg, #b88a12 0%, #f0c419 50%, #3a2d05 100%)' },
                    { id: 'take-crimson', grad: 'linear-gradient(135deg, #2b4c5e 0%, #a32028 60%, #11161d 100%)' },
                    { id: 'take-emerald', grad: 'linear-gradient(135deg, #1b5c34 0%, #44b56a 55%, #0e1712 100%)' },
                    { id: 'take-violet', grad: 'linear-gradient(135deg, #4b3275 0%, #e06d2f 65%, #16141c 100%)' },
                  ].map((tile, idx) => (
                    <Link
                      key={tile.id}
                      to={selectedMode.to}
                      className="relative aspect-video rounded-xl overflow-hidden border border-white/10 flex items-end p-2.5"
                      style={{ background: tile.grad }}
                    >
                      <span className="px-2 py-0.5 rounded-full bg-black/60 text-[10px] font-mono text-white whitespace-nowrap">
                        0{idx + 1} · {ratio} · {camera}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
