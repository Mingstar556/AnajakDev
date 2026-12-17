import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CAMERA_RIGS } from './chapters';

gsap.registerPlugin(ScrollTrigger);

const RIG_CORE_TRANSFORMS = {
  'Push In': 'scale(1.06)',
  Orbit: 'rotateY(14deg)',
  'Pan Right': 'translateX(10px)',
  'Crane Tilt': 'translateY(-8px) rotateX(10deg)',
};

export function Ch07CameraRig() {
  const sectionRef = useRef(null);
  const [activeRig, setActiveRig] = useState(CAMERA_RIGS[0]);
  const angleRef = useRef(CAMERA_RIGS[0].angle);

  const handleSelectRig = (rig) => {
    const prevMod = ((angleRef.current % 360) + 360) % 360;
    let delta = rig.angle - prevMod;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    angleRef.current += delta;
    setActiveRig(rig);
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ch07-orbit-outer',
        { rotate: -45 },
        {
          rotate: 135,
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
        '.ch07-orbit-inner',
        { rotate: 60 },
        {
          rotate: -120,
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
        '.ch07-subject-core',
        { scale: 0.88, rotateY: -18 },
        {
          scale: 1.06,
          rotateY: 18,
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

  return (
    <section
      id="ch-camera"
      ref={sectionRef}
      className="snap-start relative min-h-[100dvh] w-full flex flex-col justify-center pt-[92px] pb-8 px-6 xl:px-12 overflow-hidden bg-gradient-to-b from-[#141a18] via-[#161a1e] to-[#171a21]"
    >
      <div className="max-w-[1320px] mx-auto w-full grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-10 items-center">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-[#22e56b]">
            CHAPTER 07 // MOTION ENGINE
          </span>
          <h2 className="mt-2 font-bold-display uppercase text-4xl xl:text-5xl text-white leading-[0.95]">
            Lock the rig{' '}
            <span className="font-sunday normal-case text-[#ead191]">before you render.</span>
          </h2>
          <p className="mt-3 text-sm text-[#a1a6b3] leading-relaxed">
            Motion follows physical camera geometry, not random drift. Select axial dolly push, gimbal orbit, lateral pan, or crane elevation.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            {CAMERA_RIGS.map((rig) => (
              <button
                key={rig.id}
                type="button"
                onClick={() => handleSelectRig(rig)}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  activeRig.id === rig.id
                    ? 'bg-[#8429ff]/20 border-[#8429ff] text-white'
                    : 'bg-white/[0.03] border-white/10 text-[#a1a6b3] hover:text-white'
                }`}
              >
                <div className="font-athletic text-base">{rig.id}</div>
                <div className="font-mono text-[10px] text-[#ead191]">{rig.subtitle}</div>
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-2xl bg-[#101318] border border-white/10 p-4">
            <div className="font-mono text-[11px] text-[#22e56b]">
              {activeRig.fov} · {activeRig.speed} · {activeRig.spec}
            </div>
            <p className="mt-1.5 text-xs text-[#d0d4e0] leading-relaxed">{activeRig.desc}</p>
          </div>
        </div>

        {/* Orbital Telemetry Visualizer */}
        <div className="h-[340px] sm:h-[460px] xl:h-[520px] rounded-3xl bg-[#101318] border border-white/10 perspective-stage relative flex items-center justify-center overflow-hidden shadow-2xl">
          <svg
            viewBox="0 0 360 360"
            className="ch07-orbit-outer will-change-transform absolute w-[min(360px,80vw)] h-[min(360px,80vw)] text-[#7c8cff]/35"
          >
            <circle cx="180" cy="180" r="165" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="6 8" />
          </svg>

          <svg
            viewBox="0 0 260 260"
            className="ch07-orbit-inner will-change-transform absolute w-[min(260px,58vw)] h-[min(260px,58vw)] text-[#22e56b]/45"
          >
            <circle cx="130" cy="130" r="115" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="12 6" />
          </svg>

          {/* Active Camera Frustum Cone positioned by shortest-path angle */}
          <div
            className="absolute w-[min(330px,74vw)] h-[min(330px,74vw)] transition-transform duration-650 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none will-change-transform"
            style={{ transform: `rotate(${angleRef.current}deg)` }}
          >
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 flex flex-col items-center">
              <span className="w-4 h-4 rounded-full bg-[#22e56b] shadow-[0_0_18px_#22e56b]" />
              <div className="w-0 h-0 border-l-[24px] border-r-[24px] border-b-[52px] border-l-transparent border-r-transparent border-b-[#8429ff]/30" />
            </div>
          </div>

          <div className="ch07-subject-core preserve-3d will-change-transform">
            <div
              className="w-32 h-32 sm:w-36 sm:h-36 rounded-3xl bg-gradient-to-br from-[#8429ff] via-[#2b1f4a] to-[#141519] border border-white/30 shadow-[0_24px_60px_rgba(132,41,255,0.4)] flex flex-col items-center justify-center p-4 text-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ transform: RIG_CORE_TRANSFORMS[activeRig.id] || 'none' }}
            >
              <span className="font-mono text-[10px] text-[#ead191]">SUBJECT</span>
              <span className="font-bold-display uppercase text-xl text-white mt-1">
                {activeRig.id}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
