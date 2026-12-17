import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Coins } from 'lucide-react';
import { STUDIO_LINKS } from '../Navbar';

gsap.registerPlugin(ScrollTrigger);

export function Ch14GiantFooter() {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ch14-wordmark',
        { scale: 0.88, y: 45, letterSpacing: '0.08em', opacity: 0.35 },
        {
          scale: 1,
          y: 0,
          letterSpacing: '-0.02em',
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            end: 'bottom bottom',
            scrub: 0.5,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="ch-footer"
      ref={sectionRef}
      className="snap-start relative min-h-[100dvh] w-full flex flex-col justify-between pt-[92px] pb-4 px-6 xl:px-12 overflow-hidden bg-gradient-to-b from-[#171a21] via-[#15161b] to-[#141519]"
    >
      <div className="max-w-6xl mx-auto w-full my-auto">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#7c8cff]">
              CHAPTER 14 // ALL FIVE STUDIOS
            </span>
            <h2 className="mt-1 font-bold-display uppercase tracking-wide text-3xl xl:text-4xl text-white">
              Enter the studio.
            </h2>
          </div>
          <div className="flex items-center gap-2.5">
            <Link to="/text-to-video" className="btn-gold px-5 py-2 text-xs">
              Launch Studio
            </Link>
            <Link to="/credits" className="btn-obsidian px-4 py-2 text-xs font-bold">
              See Plans
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
          {STUDIO_LINKS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.to}
                to={tool.to}
                className="glass-card glass-card-hover p-4 flex flex-col justify-between gap-2.5 group"
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-xl bg-white/[0.07] border border-white/12 text-white grid place-items-center group-hover:scale-105 group-hover:bg-white group-hover:text-[#141519] transition-all">
                    <Icon size={17} />
                  </span>
                  <ArrowUpRight size={15} className="text-[#a1a6b3] group-hover:text-white transition-all" />
                </div>
                <div>
                  <div className="font-athletic text-base text-white tracking-wide">
                    {tool.label}
                  </div>
                  <p className="mt-0.5 text-xs text-[#a1a6b3] line-clamp-2">{tool.desc}</p>
                </div>
              </Link>
            );
          })}

          <Link
            to="/credits"
            className="glass-card glass-card-hover p-4 flex flex-col justify-between gap-2.5 group border-[#8429ff]/35"
          >
            <div className="flex items-center justify-between">
              <span className="w-9 h-9 rounded-xl bg-[#8429ff]/20 border border-[#8429ff]/40 text-[#c299ff] grid place-items-center group-hover:scale-105 transition-transform">
                <Coins size={17} />
              </span>
              <ArrowUpRight size={15} className="text-[#a1a6b3] group-hover:text-white transition-all" />
            </div>
            <div>
              <div className="font-athletic text-base text-white tracking-wide">
                Credits &amp; Plans
              </div>
              <p className="mt-0.5 text-xs text-[#a1a6b3] line-clamp-2">
                Starter free balance, Pro monthly, and instant credit top-up packs.
              </p>
            </div>
          </Link>
        </div>
      </div>

      <footer className="max-w-[1400px] mx-auto w-full pt-4 border-t border-white/[0.08]">
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#707584] mb-2">
          <span className="font-mono text-[11px]">
            ANAJAK.DEV — BROWSER PRODUCTION WORKBENCH · VIDEO (WEBM) · STILLS (PNG) · AUDIO (48KHZ WAV)
          </span>
          <div className="flex flex-wrap items-center gap-5 font-bold">
            <Link to="/text-to-video" className="hover:text-white transition-colors">Video</Link>
            <Link to="/text-to-photo" className="hover:text-white transition-colors">Photo</Link>
            <Link to="/photo-to-video" className="hover:text-white transition-colors">Animate</Link>
            <Link to="/clone-voices" className="hover:text-white transition-colors">Voices</Link>
            <Link to="/credits" className="hover:text-white transition-colors">Pricing</Link>
          </div>
        </div>
        <div className="ch14-wordmark font-bold-display uppercase text-[11vw] lg:text-[7.2rem] xl:text-[8.6rem] leading-[0.82] tracking-tight text-[#8429ff] select-none text-center">
          ANAJAK.DEV
        </div>
      </footer>
    </section>
  );
}
