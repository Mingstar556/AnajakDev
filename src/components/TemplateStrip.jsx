import { useEffect, useRef, useState } from 'react';
import { renderPhotoCanvas } from '../utils/canvasMedia';

const TEMPLATE_PRESETS = [
  { title: 'Gold Horizon', prompt: 'Obsidian desert horizon with warm gold rim light' },
  { title: 'Silk Motion', prompt: 'Molten champagne silk flowing across dark glass' },
  { title: 'Aurora Core', prompt: 'Luminous gold aurora ribbon in deep obsidian studio' },
  { title: 'Studio Key', prompt: 'Matte black product silhouette under warm key light' },
  { title: 'Orbit Ring', prompt: 'Metallic gold ring rotating in obsidian space' },
];

const LOOP_ITEMS = [...TEMPLATE_PRESETS, ...TEMPLATE_PRESETS, ...TEMPLATE_PRESETS];

export function TemplateStrip({ onSelect }) {
  const railRef = useRef(null);
  const dragState = useRef({ active: false, moved: false, startX: 0, startScrollLeft: 0 });
  const snapTimerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [thumbs, setThumbs] = useState([]);
  const [centerIdx, setCenterIdx] = useState(7);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 360;
    const generated = TEMPLATE_PRESETS.map((preset, idx) => {
      renderPhotoCanvas(canvas, preset.prompt, 'Obsidian Gold', idx);
      return canvas.toDataURL('image/webp', 0.85);
    });
    setThumbs(generated);
  }, []);

  const getNearestCenterIdx = (el) => {
    const railCenter = el.scrollLeft + el.clientWidth / 2;
    let bestIdx = 0;
    let bestDist = Infinity;
    Array.from(el.children).forEach((child, idx) => {
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(railCenter - childCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    return bestIdx;
  };

  const snapToNearest = () => {
    const el = railRef.current;
    if (!el) return;
    const idx = getNearestCenterIdx(el);
    const card = el.children[idx];
    if (card) {
      el.scrollTo({
        left: card.offsetLeft - el.clientWidth / 2 + card.offsetWidth / 2,
        behavior: 'smooth',
      });
    }
  };

  const syncCenterAndLoop = () => {
    const el = railRef.current;
    if (!el) return;

    const oneSetWidth = el.scrollWidth / 3;
    if (oneSetWidth > 0) {
      if (el.scrollLeft < oneSetWidth * 0.45) {
        el.scrollLeft += oneSetWidth;
      } else if (el.scrollLeft > oneSetWidth * 1.55) {
        el.scrollLeft -= oneSetWidth;
      }
    }

    setCenterIdx(getNearestCenterIdx(el));

    if (!dragState.current.active) {
      clearTimeout(snapTimerRef.current);
      snapTimerRef.current = setTimeout(snapToNearest, 110);
    }
  };

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    const midCard = el.children[7];
    if (midCard) {
      el.scrollLeft = midCard.offsetLeft - el.clientWidth / 2 + midCard.offsetWidth / 2;
    }
    setCenterIdx(7);
    return () => clearTimeout(snapTimerRef.current);
  }, [thumbs]);

  const handleMouseDown = (e) => {
    const el = railRef.current;
    if (!el) return;
    clearTimeout(snapTimerRef.current);
    dragState.current = {
      active: true,
      moved: false,
      startX: e.pageX - el.offsetLeft,
      startScrollLeft: el.scrollLeft,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e) => {
    const el = railRef.current;
    if (!el || !dragState.current.active) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const delta = x - dragState.current.startX;
    if (Math.abs(delta) > 4) dragState.current.moved = true;
    el.scrollLeft = dragState.current.startScrollLeft - delta * 1.25;
  };

  const stopDragging = () => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    setIsDragging(false);
    snapToNearest();
  };

  const handleWheel = (e) => {
    const el = railRef.current;
    if (!el || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    el.scrollLeft += e.deltaY;
  };

  return (
    <section aria-label="Style presets" className="w-full max-w-6xl mx-auto mt-10">
      <div className="text-center mb-2">
        <span className="font-mono text-xs uppercase tracking-widest text-[#f3cc68]">
          Featured Templates
        </span>
        <p className="mt-1 text-xs text-[#6c6860]">
          Drag or scroll continuously, every card snaps to center
        </p>
      </div>

      <div
        ref={railRef}
        onScroll={syncCenterAndLoop}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
        onWheel={handleWheel}
        className={`no-scrollbar snap-x snap-mandatory flex items-center gap-2 overflow-x-auto py-12 px-8 select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {LOOP_ITEMS.map((preset, idx) => {
          const isCenter = idx === centerIdx;
          const thumb = thumbs[idx % TEMPLATE_PRESETS.length];
          return (
            <button
              key={`${preset.title}-${idx}`}
              type="button"
              onClick={() => {
                if (dragState.current.moved) return;
                const el = railRef.current;
                const card = el?.children[idx];
                if (el && card) {
                  el.scrollTo({
                    left: card.offsetLeft - el.clientWidth / 2 + card.offsetWidth / 2,
                    behavior: 'smooth',
                  });
                }
                if (onSelect) onSelect(preset.prompt);
              }}
              className={`snap-center group relative w-56 sm:w-64 aspect-[9/14] shrink-0 rounded-3xl overflow-hidden border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] text-left cursor-pointer ${
                isCenter
                  ? 'z-20 scale-[1.16] opacity-100 blur-0 border-[#f3cc68]/75 shadow-[0_28px_60px_-12px_rgba(229,181,59,0.42)]'
                  : 'z-10 scale-[0.8] opacity-60 blur-[2px] border-white/10 hover:opacity-90 hover:blur-0 hover:scale-[0.88]'
              }`}
            >
              {thumb && (
                <img
                  src={thumb}
                  alt={preset.title}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/95 via-black/60 to-transparent">
                <div className="text-sm font-semibold text-[#f2f0eb]">{preset.title}</div>
                <div className="mt-0.5 text-xs text-[#a29e95] line-clamp-1">{preset.prompt}</div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
