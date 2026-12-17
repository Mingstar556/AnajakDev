import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { MAKER_ROLES, GUIDE_CARDS } from './chapters';

gsap.registerPlugin(ScrollTrigger);

export function Ch11BuiltForMakers() {
  const sectionRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ch11-built-for',
        { x: -70, opacity: 0.3 },
        {
          x: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 90%',
            end: 'top 25%',
            scrub: 0.5,
          },
        }
      );

      gsap.fromTo(
        '.ch11-makers',
        { x: 70, opacity: 0.3 },
        {
          x: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 90%',
            end: 'top 25%',
            scrub: 0.5,
          },
        }
      );

      gsap.fromTo(
        '.ch11-emblem',
        { scale: 0.65, rotate: -90 },
        {
          scale: 1,
          rotate: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 90%',
            end: 'top 25%',
            scrub: 0.5,
          },
        }
      );

      gsap.fromTo(
        '.ch11-guide-card',
        { y: 65, opacity: 0.35 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.1,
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

  const activeMaker = MAKER_ROLES[activeIdx];

  return (
    <section
      id="ch-makers"
      ref={sectionRef}
      className="snap-start relative min-h-[100dvh] w-full flex flex-col justify-center pt-[92px] pb-8 px-6 xl:px-12 overflow-hidden bg-gradient-to-b from-[#191826] via-[#1a1726] to-[#1a1524]"
    >
      <div className="max-w-[1320px] mx-auto w-full">
        <div className="text-center mb-3">
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#7c8cff]">
            CHAPTER 11 // BUILT FOR MAKERS
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-center">
          <div className="ch11-built-for flex flex-col items-start leading-[0.82]">
            <span className="font-bold-display uppercase text-2xl sm:text-4xl text-white tracking-wide">
              BUILT
            </span>
            <span className="font-bold-display uppercase text-5xl sm:text-7xl xl:text-[5.5rem] text-white">
              FOR
            </span>
          </div>

          <div className="ch11-emblem w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#8429ff] grid place-items-center shadow-lg">
            <span className="w-7 h-4 rounded-full bg-[#141519] grid place-items-center">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ead191]" />
            </span>
          </div>

          <span className="ch11-makers font-bold-display uppercase text-6xl sm:text-8xl xl:text-[6.8rem] leading-[0.85] text-white tracking-tight">
            MAKERS
          </span>
        </div>

        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {MAKER_ROLES.map((item, idx) => (
              <button
                key={item.role}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  idx === activeIdx
                    ? 'bg-[#8429ff] text-white shadow-md'
                    : 'bg-white/[0.05] text-[#a1a6b3] hover:text-white'
                }`}
              >
                {item.role}
              </button>
            ))}
          </div>

          <div key={activeMaker.role} className="mt-4 text-center max-w-2xl mx-auto fade-up">
            <p className="text-sm sm:text-base text-[#d2d6e0]">{activeMaker.summary}</p>
            <Link
              to={activeMaker.ctaTo}
              className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#22e56b] hover:underline"
            >
              {activeMaker.ctaLabel} <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-5">
          {GUIDE_CARDS.map((card) => (
            <div key={card.title} className="ch11-guide-card will-change-[transform,opacity]">
              <Link
                to={card.to}
                className={`${card.bg} h-full group rounded-3xl p-4 text-[#101216] shadow-2xl border border-black/15 flex flex-col justify-between transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5`}
              >
              <div className={`h-32 xl:h-36 rounded-2xl bg-gradient-to-br ${card.grad} border border-black/20 p-3 flex items-end justify-between`}>
                <span className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-black/55 text-white">
                  {card.sub}
                </span>
                <ArrowUpRight size={18} className="text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>

              <div className="pt-4 flex items-center justify-between gap-2">
                <div className="font-bold-display uppercase text-2xl xl:text-3xl leading-[0.9] tracking-tight">
                  {card.title}
                </div>
                <span className="font-roasting text-base font-semibold opacity-80 shrink-0">
                  open →
                </span>
              </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
