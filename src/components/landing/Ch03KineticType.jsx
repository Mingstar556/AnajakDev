import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function Ch03KineticType() {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const skew1 = gsap.quickTo('.kinetic-row-1', 'skewX', { duration: 0.35, ease: 'power3.out' });
      const skew2 = gsap.quickTo('.kinetic-row-2', 'skewX', { duration: 0.35, ease: 'power3.out' });
      const skew3 = gsap.quickTo('.kinetic-row-3', 'skewX', { duration: 0.35, ease: 'power3.out' });

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = Math.max(-3.5, Math.min(3.5, self.getVelocity() / 420));
          skew1(v);
          skew2(-v);
          skew3(v * 0.7);
        },
      });

      gsap.fromTo(
        '.kinetic-row-1',
        { x: -180 },
        {
          x: 130,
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
        '.kinetic-row-2',
        { x: 180 },
        {
          x: -130,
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
        '.kinetic-row-3',
        { x: -120 },
        {
          x: 100,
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
        '.ch03-bg-arc',
        { rotate: 0, opacity: 0.2 },
        {
          rotate: 90,
          opacity: 0.45,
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
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="ch-kinetic"
      ref={sectionRef}
      className="snap-start relative min-h-[100dvh] w-full flex flex-col justify-between pt-[92px] pb-12 px-6 xl:px-12 overflow-hidden bg-gradient-to-b from-[#191826] via-[#161826] to-[#131824] select-none"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="ch03-bg-arc pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2 w-[520px] h-[520px] text-[#8429ff]"
      >
        <circle cx="200" cy="200" r="180" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="10 14" />
      </svg>

      <div className="max-w-[1360px] mx-auto w-full flex items-center justify-between relative z-10">
        <span className="font-slab text-sm uppercase tracking-widest text-[#8429ff]">
          CHAPTER 03 // SCROLL KINETIC STAGE
        </span>
        <span className="font-roasting text-lg text-[#ead191]">
          scroll up &amp; down to steer type
        </span>
      </div>

      <div className="flex flex-col gap-6 xl:gap-10 my-auto relative z-10">
        <div className="kinetic-row-1 will-change-transform whitespace-nowrap font-bold-display uppercase tracking-wide text-5xl lg:text-[5.5rem] xl:text-[6.8rem] leading-none text-white">
          TEXT TO VIDEO — <span className="text-[#22e56b]">PUSH IN</span> · ORBIT · PAN RIGHT — 16:9 · 9:16 · 1:1
        </div>

        <div className="kinetic-row-2 will-change-transform whitespace-nowrap font-athletic uppercase tracking-wider text-5xl lg:text-[5.5rem] xl:text-[6.8rem] leading-none text-[#d3d7e4] text-right">
          TEXT TO PHOTO — <span className="font-sunday normal-case text-[#ead191]">4-Up Lighting Grids</span> — PHOTO TO VIDEO
        </div>

        <div className="kinetic-row-3 will-change-transform whitespace-nowrap font-slab uppercase tracking-wide text-4xl lg:text-[4.6rem] xl:text-[5.6rem] leading-none text-[#9aa2b8]">
          CLONE VOICES — TEXT TO SPEECH — <span className="font-roasting normal-case text-[#8429ff] text-[1.15em]">48kHz WAV Master</span>
        </div>
      </div>

      <div className="max-w-[1360px] mx-auto w-full flex justify-end relative z-10">
        <span className="font-mono text-xs text-[#707584]">CONTINUOUS SCRUB CHOREOGRAPHY</span>
      </div>
    </section>
  );
}
