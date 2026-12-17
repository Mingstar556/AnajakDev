import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PARALLAX_FRAMES } from './chapters';
import { BACKGROUND_GALLERY, generateShowcaseGallery } from '../../utils/showcaseArt';

gsap.registerPlugin(ScrollTrigger);

export function Ch02ParallaxFrames() {
  const sectionRef = useRef(null);
  const artMap = useMemo(() => generateShowcaseGallery(), []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ch02-orbital-ring',
        { rotate: -30, scale: 0.9 },
        {
          rotate: 110,
          scale: 1.08,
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
        '[data-depth="slow"]',
        { y: 45, rotate: -3 },
        {
          y: -55,
          rotate: 2,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.55,
          },
        }
      );

      gsap.fromTo(
        '[data-depth="mid"]',
        { y: 95, rotate: 4 },
        {
          y: -105,
          rotate: -2,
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
        '[data-depth="fast"]',
        { y: 150, scale: 0.94 },
        {
          y: -165,
          scale: 1.04,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.45,
          },
        }
      );

      gsap.fromTo(
        '.ch02-copy-shell',
        { y: 26, opacity: 0.35, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            end: 'center 55%',
            scrub: 0.5,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="ch-frames"
      ref={sectionRef}
      className="snap-start relative min-h-[100dvh] w-full flex flex-col justify-center items-center pt-[92px] pb-8 px-6 xl:px-12 overflow-hidden bg-gradient-to-b from-[#141519] via-[#171721] to-[#191826]"
    >
      <div className="relative max-w-[1360px] w-full md:h-[640px] py-12 md:py-0 flex items-center justify-center">
        <div
          aria-hidden="true"
          className="ch02-orbital-ring pointer-events-none absolute w-[420px] h-[420px] rounded-full border border-dashed border-[#8429ff]/35 will-change-transform"
        />

        {/* 6 Floating Parallax Gallery Cards with rich 2D & Human Posing Artworks */}
        {PARALLAX_FRAMES.map((frame, idx) => {
          const artItem = BACKGROUND_GALLERY[idx % BACKGROUND_GALLERY.length];
          const artUrl = artMap[artItem.id];
          return (
            <div
              key={frame.tag}
              data-depth={frame.depth}
              className={`hidden md:flex absolute ${frame.pos} rounded-2xl border border-white/15 bg-gradient-to-br ${frame.grad} overflow-hidden flex-col justify-between shadow-2xl pointer-events-none select-none will-change-transform`}
            >
              {artUrl && (
                <img
                  src={artUrl}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover opacity-85"
                />
              )}
              <div className="relative z-10 p-3 flex flex-col justify-between h-full bg-gradient-to-t from-black/85 via-black/15 to-transparent">
                <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/65 text-white/90 self-start">
                  {frame.tag}
                </span>
                <span className="font-athletic text-base text-white tracking-wide">
                  {frame.title}
                </span>
              </div>
            </div>
          );
        })}

        <div className="ch02-copy-shell relative z-20 max-w-xl text-center px-6 py-8 rounded-3xl bg-[#141519]/80 backdrop-blur-md border border-white/10 shadow-2xl will-change-[transform,opacity]">
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#7c8cff]">
            CHAPTER 02 // VISUAL CRAFT
          </span>
          <h2 className="mt-2 font-bold-display uppercase text-4xl xl:text-6xl leading-[0.94] tracking-tight text-white">
            Built to look shot,{' '}
            <span className="font-sunday normal-case text-[#ead191] text-[1.06em]">
              not synthesized.
            </span>
          </h2>
          <p className="mt-4 text-sm xl:text-base text-[#b5bac7] leading-relaxed">
            Rich 2D illustrations, human posing silhouettes, and editorial scenes glide smoothly out of frame as you scroll.
          </p>
        </div>
      </div>
    </section>
  );
}
