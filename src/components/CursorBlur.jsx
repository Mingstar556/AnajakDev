import { useEffect, useRef } from 'react';

const INTERACTIVE_SELECTOR =
  'button, a, input, textarea, select, label, [role="button"], .glass-card-hover, .btn-gold, .btn-obsidian, .nav-pill';

export function CursorBlur() {
  const orbRef = useRef(null);

  useEffect(() => {
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isCoarse || reduced) return;

    const el = orbRef.current;
    if (!el) return;

    let targetX = -200;
    let targetY = -200;
    let currentX = -200;
    let currentY = -200;
    let visible = false;
    let rafId = 0;

    const onMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const overInteractive =
        e.target instanceof Element && Boolean(e.target.closest(INTERACTIVE_SELECTOR));

      if (overInteractive) {
        visible = false;
        el.style.opacity = '0';
        return;
      }

      if (!visible) {
        visible = true;
        currentX = targetX;
        currentY = targetY;
      }
      el.style.opacity = '1';
    };

    const onLeave = () => {
      visible = false;
      el.style.opacity = '0';
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      el.style.transform = `translate3d(${currentX - 48}px, ${currentY - 48}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={orbRef}
      aria-hidden="true"
      className="fixed top-0 left-0 w-24 h-24 rounded-full pointer-events-none z-[150] opacity-0 transition-opacity duration-200 backdrop-blur-[3px]"
      style={{
        background:
          'radial-gradient(circle, rgba(243,204,104,0.18) 0%, rgba(217,170,60,0.06) 55%, transparent 75%)',
      }}
    />
  );
}
