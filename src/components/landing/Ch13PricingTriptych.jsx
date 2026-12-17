import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, ArrowUpRight } from 'lucide-react';
import { PRICING_TIERS } from './chapters';

gsap.registerPlugin(ScrollTrigger);

export function Ch13PricingTriptych() {
  const sectionRef = useRef(null);
  const [billingMode, setBillingMode] = useState('monthly');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ch13-tier-left',
        { y: 36, x: -16, opacity: 0.55 },
        {
          y: 0,
          x: 0,
          opacity: 1,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 92%',
            end: 'top 52%',
            scrub: 0.5,
          },
        }
      );

      gsap.fromTo(
        '.ch13-tier-center',
        { y: 24, opacity: 0.65 },
        {
          y: 0,
          opacity: 1,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 92%',
            end: 'top 52%',
            scrub: 0.5,
          },
        }
      );

      gsap.fromTo(
        '.ch13-tier-right',
        { y: 36, x: 16, opacity: 0.55 },
        {
          y: 0,
          x: 0,
          opacity: 1,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 92%',
            end: 'top 52%',
            scrub: 0.5,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="ch-pricing"
      ref={sectionRef}
      className="snap-start relative min-h-[100dvh] w-full flex flex-col justify-center pt-[92px] pb-8 px-6 xl:px-12 overflow-hidden bg-gradient-to-b from-[#131824] via-[#151923] to-[#171a21]"
    >
      <div className="max-w-[1200px] mx-auto w-full text-center">
        <span className="font-mono text-[11px] uppercase tracking-widest text-[#ead191]">
          CHAPTER 13 // PLANS &amp; CREDITS
        </span>
        <h2 className="mt-1 font-bold-display uppercase text-4xl xl:text-5xl text-white">
          Transparent credits. Zero surprise multipliers.
        </h2>

        <div className="mt-4 inline-flex p-1 rounded-full bg-white/[0.06] border border-white/10">
          {[
            { id: 'monthly', label: 'Monthly Studio' },
            { id: 'pack', label: 'One-Time Credit Packs' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setBillingMode(opt.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                billingMode === opt.id ? 'bg-white text-[#141519]' : 'text-[#a1a6b3] hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch text-left">
          {PRICING_TIERS.map((tier, idx) => {
            const animClass =
              idx === 0 ? 'ch13-tier-left' : idx === 1 ? 'ch13-tier-center' : 'ch13-tier-right';
            const bullets = billingMode === 'monthly' ? tier.bullets : tier.packBullets;
            const ctaText = billingMode === 'monthly' ? tier.cta : tier.packCta;
            const ctaLink = billingMode === 'monthly' ? tier.to : tier.packTo;
            return (
              <div
                key={tier.id}
                className={`${animClass} will-change-[transform,opacity] rounded-3xl p-5 xl:p-6 flex flex-col justify-between ${
                  tier.featured
                    ? 'bg-[#1d202b] border border-[#8429ff]/65 shadow-[0_28px_80px_-20px_rgba(132,41,255,0.38)]'
                    : 'glass-card gsap-scrub-card border-white/12'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-athletic text-xl text-white">{tier.name}</span>
                    {tier.featured && (
                      <span className="font-mono text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#ead191] text-[#141519]">
                        Popular
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 flex items-baseline gap-1.5">
                    <span className="font-bold-display text-4xl text-white">
                      {billingMode === 'monthly' ? tier.monthly : tier.pack}
                    </span>
                    <span className="font-mono text-xs text-[#a1a6b3]">
                      {billingMode === 'monthly' ? '/ mo' : 'one-time'}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-[#ead191] font-mono">
                    {billingMode === 'monthly' ? tier.tagline : tier.packLabel}
                  </div>

                  <ul className="mt-4 flex flex-col gap-2 text-xs text-[#d0d4e0]">
                    {bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2">
                        <Check size={14} className="text-[#22e56b] shrink-0 mt-0.5" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={ctaLink}
                  className={`mt-5 w-full py-2.5 text-xs ${
                    tier.featured ? 'btn-gold' : 'btn-obsidian font-bold'
                  }`}
                >
                  {ctaText} <ArrowUpRight size={13} />
                </Link>
              </div>
            );
          })}
        </div>

        <div className="mt-6 text-xs text-[#a1a6b3]">
          Want the exact credit breakdown per shot, still grid, and audio minute?{' '}
          <Link to="/credits" className="text-[#22e56b] font-bold hover:underline">
            View Full Credit Ledger (/credits) →
          </Link>
        </div>
      </div>
    </section>
  );
}
