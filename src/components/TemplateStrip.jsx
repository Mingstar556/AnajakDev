import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Check } from 'lucide-react';

export const SHOWCASE_TEMPLATES = [
  {
    id: 'dolly',
    title: 'Anamorphic Dolly In',
    tag: 'TEXT TO VIDEO · 16:9',
    prompt: 'Slow Push In through misted greenhouse glass, warm sodium backlight, shallow depth of field.',
    palette: ['#182924', '#3d735e', '#d8b86a'],
    mode: 'river',
  },
  {
    id: 'lighting',
    title: 'Editorial 4-Up Key Light',
    tag: 'TEXT TO PHOTO · 1:1',
    prompt: 'Matte ceramic vessel on raw travertine, split studio strobe, crisp shadow falloff.',
    palette: ['#2b2621', '#c78a52', '#f0dec0'],
    mode: 'origami',
  },
  {
    id: 'lookbook',
    title: 'Vertical Lookbook Orbit',
    tag: 'PHOTO TO VIDEO · 9:16',
    prompt: 'Upload editorial still · 12° Orbit arc, subtle fabric sway, steady horizon lock.',
    palette: ['#25163d', '#8429ff', '#ead191'],
    mode: 'kinetic',
  },
  {
    id: 'macro',
    title: 'Product Macro Pan',
    tag: 'TEXT TO VIDEO · 16:9',
    prompt: 'Pan Right across brushed titanium bezel, specular studio sweep, dark slate backdrop.',
    palette: ['#17202b', '#4d6f8c', '#7c8cff'],
    mode: 'solar',
  },
  {
    id: 'voice',
    title: 'Documentary Voice Read',
    tag: 'AUDIO LAB · 48KHZ WAV',
    prompt: 'Saved vocal profile · Low chest resonance, -8% pacing, clean room tone.',
    palette: ['#1b2333', '#22e56b', '#1447d4'],
    mode: 'botanical',
  },
];

export const COMPOSER_VIDEO_TEMPLATES = [
  {
    id: 'urban-night',
    title: 'Urban Nightlife',
    tag: 'CINEMA · 16:9',
    ratio: '16:9',
    mode: 'river',
    palette: ['#182924', '#3d735e', '#d8b86a'],
    prompt: 'A bustling city street at night, neon lights reflecting on wet pavement, people walking.',
  },
  {
    id: 'mountain-sun',
    title: 'Mountain Sunrise',
    tag: 'CINEMA · 16:9',
    ratio: '16:9',
    mode: 'solar',
    palette: ['#2b2621', '#c78a52', '#f0dec0'],
    prompt: 'A panoramic view of mountains at sunrise, golden light illuminating peaks and valleys.',
  },
  {
    id: 'reel-hook',
    title: '3-Second Reel Hook',
    tag: 'VERTICAL · 9:16',
    ratio: '9:16',
    mode: 'kinetic',
    palette: ['#25163d', '#8429ff', '#ead191'],
    prompt: 'Vertical studio fashion portrait, crisp key light, subtle fabric sway, steady horizon lock.',
  },
  {
    id: 'ocean-waves',
    title: 'Ocean Waves',
    tag: 'CINEMA · 16:9',
    ratio: '16:9',
    mode: 'river',
    palette: ['#17202b', '#4d6f8c', '#7c8cff'],
    prompt: 'Close-up of waves crashing on a rocky shore, water splashing and sunlight glistening.',
  },
  {
    id: 'desert-mirage',
    title: 'Desert Mirage',
    tag: 'CINEMA · 16:9',
    ratio: '16:9',
    mode: 'origami',
    palette: ['#2b2621', '#d8b86a', '#f0dec0'],
    prompt: 'A vast desert landscape with rolling dunes, a distant mirage shimmering in the heat.',
  },
  {
    id: 'forest-trail',
    title: 'Forest Trail',
    tag: 'CINEMA · 16:9',
    ratio: '16:9',
    mode: 'botanical',
    palette: ['#182924', '#22e56b', '#ead191'],
    prompt: 'A winding trail through a dense forest, sunlight filtering through leaves, soft mist.',
  },
];

export const COMPOSER_PHOTO_TEMPLATES = [
  {
    id: 'ad-packshot',
    title: '4-Up Ad Packshot',
    tag: 'STUDIO · 16:9',
    ratio: '16:9',
    mode: 'origami',
    palette: ['#2b2621', '#c78a52', '#f0dec0'],
    prompt: 'Glass skincare dropper bottle on travertine plinth, crisp studio strobe, clean shadow falloff.',
  },
  {
    id: 'city-skyline',
    title: 'City Skyline',
    tag: 'EDITORIAL · 16:9',
    ratio: '16:9',
    mode: 'solar',
    palette: ['#17202b', '#4d6f8c', '#7c8cff'],
    prompt: 'A dramatic city skyline at dusk, buildings silhouetted against a colorful sunset sky.',
  },
  {
    id: 'cozy-coffee',
    title: 'Cozy Coffee Shop',
    tag: 'LIFESTYLE · 16:9',
    ratio: '16:9',
    mode: 'river',
    palette: ['#2b2621', '#c78a52', '#ead191'],
    prompt: 'A warm, inviting coffee shop interior, soft tungsten lighting, ceramic cup on oak counter.',
  },
  {
    id: 'autumn-leaves',
    title: 'Autumn Leaves',
    tag: 'MACRO · 9:16',
    ratio: '9:16',
    mode: 'kinetic',
    palette: ['#25163d', '#c78a52', '#ead191'],
    prompt: 'Close-up of vibrant autumn leaves, rich reds and oranges against a soft blurred background.',
  },
  {
    id: 'snowy-peak',
    title: 'Snowy Mountain Peak',
    tag: 'LANDSCAPE · 16:9',
    ratio: '16:9',
    mode: 'solar',
    palette: ['#17202b', '#7c8cff', '#ffffff'],
    prompt: 'Snow-covered mountain peak under a clear cobalt sky with crisp alpine sunlight.',
  },
  {
    id: 'wildflower-meadow',
    title: 'Wildflower Meadow',
    tag: 'OUTDOOR · 9:16',
    ratio: '9:16',
    mode: 'botanical',
    palette: ['#182924', '#22e56b', '#ead191'],
    prompt: 'A vibrant meadow filled with wildflowers, warm afternoon breeze under a bright sky.',
  },
];

// 3x duplicated for seamless infinite loop; index 7 sits centered as the 3rd of 5 visible cards
const LOOP_ITEMS = [...SHOWCASE_TEMPLATES, ...SHOWCASE_TEMPLATES, ...SHOWCASE_TEMPLATES];
const INITIAL_CENTER_INDEX = 7;

function paintCardArtwork(canvas, item) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const [c1, c2, c3] = item.palette;

  ctx.clearRect(0, 0, w, h);

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, c1);
  bg.addColorStop(1, '#0e1016');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (item.mode === 'river') {
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.35, 16, w * 0.5, h * 0.35, w * 0.65);
    glow.addColorStop(0, c3);
    glow.addColorStop(0.6, c2);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = w * 0.05;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w * 0.25, h * 0.9);
    ctx.bezierCurveTo(w * 0.75, h * 0.6, w * 0.2, h * 0.35, w * 0.68, h * 0.1);
    ctx.stroke();
  } else if (item.mode === 'origami') {
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(w * 0.18, h * 0.44);
    ctx.lineTo(w * 0.52, h * 0.16);
    ctx.lineTo(w * 0.8, h * 0.48);
    ctx.lineTo(w * 0.45, h * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c3;
    ctx.beginPath();
    ctx.moveTo(w * 0.52, h * 0.16);
    ctx.lineTo(w * 0.82, h * 0.26);
    ctx.lineTo(w * 0.58, h * 0.52);
    ctx.closePath();
    ctx.fill();
  } else if (item.mode === 'kinetic') {
    const rad = ctx.createRadialGradient(w * 0.5, h * 0.42, 16, w * 0.5, h * 0.42, w * 0.68);
    rad.addColorStop(0, c2);
    rad.addColorStop(0.55, c1);
    rad.addColorStop(1, '#120d1c');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = c3;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.46, w * 0.32, h * 0.18, -0.35, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.34, w * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c3;
    ctx.fillRect(w * 0.38, h * 0.45, w * 0.24, h * 0.25);
  } else if (item.mode === 'solar') {
    const orb = ctx.createRadialGradient(w * 0.38, h * 0.42, 12, w * 0.55, h * 0.48, w * 0.5);
    orb.addColorStop(0, '#ffffff');
    orb.addColorStop(0.3, c3);
    orb.addColorStop(0.7, c2);
    orb.addColorStop(1, '#0d1016');
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(w * 0.54, h * 0.46, w * 0.34, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = c3;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = c2;
    for (let i = 0; i < 12; i += 1) {
      const barH = h * (0.16 + 0.48 * Math.abs(Math.sin(i * 0.7)));
      ctx.fillRect(w * 0.1 + i * (w * 0.068), h * 0.48 - barH / 2, w * 0.04, barH);
    }
  }
}

export function TemplateStrip({ onSelect, variant = 'reel', category = 'all' }) {
  const railRef = useRef(null);
  const dragState = useRef({ active: false, moved: false, startX: 0, startScrollLeft: 0 });
  const snapTimerRef = useRef(null);
  const rafRef = useRef(0);
  const lastCenterIdxRef = useRef(INITIAL_CENTER_INDEX);
  const mountedRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const [thumbs, setThumbs] = useState({});
  const [centerIdx, setCenterIdx] = useState(INITIAL_CENTER_INDEX);

  const composerItems =
    category === 'photo'
      ? COMPOSER_PHOTO_TEMPLATES
      : category === 'video'
        ? COMPOSER_VIDEO_TEMPLATES
        : [...COMPOSER_VIDEO_TEMPLATES.slice(0, 3), ...COMPOSER_PHOTO_TEMPLATES.slice(0, 3)];

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 320;
    const out = {};
    const list = variant === 'composer' ? composerItems : SHOWCASE_TEMPLATES;
    list.forEach((item) => {
      paintCardArtwork(canvas, item);
      out[item.id] = canvas.toDataURL('image/webp', 0.88);
    });
    setThumbs(out);
  }, [variant, category]);

  const getScrollBehavior = (preferred = 'smooth') => {
    if (preferred === 'instant') return 'instant';
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : preferred;
  };

  const centerCardByIdx = (idx, behavior = 'smooth') => {
    const el = railRef.current;
    const card = el?.children[idx];
    if (!el || !card) return;
    el.scrollTo({
      left: card.offsetLeft - el.clientWidth / 2 + card.offsetWidth / 2,
      behavior: getScrollBehavior(behavior),
    });
  };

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
    centerCardByIdx(getNearestCenterIdx(el), 'smooth');
  };

  const syncCenterAndLoop = () => {
    const el = railRef.current;
    if (!el || variant === 'composer') return;

    const oneSetWidth = el.scrollWidth / 3;
    if (oneSetWidth > 0) {
      let deltaLoop = 0;
      if (el.scrollLeft < oneSetWidth * 0.45) {
        deltaLoop = oneSetWidth;
      } else if (el.scrollLeft > oneSetWidth * 1.55) {
        deltaLoop = -oneSetWidth;
      }
      if (deltaLoop !== 0) {
        el.scrollLeft += deltaLoop;
        if (dragState.current.active) {
          dragState.current.startScrollLeft += deltaLoop;
        }
      }
    }

    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        const nextIdx = getNearestCenterIdx(el);
        if (nextIdx !== lastCenterIdxRef.current) {
          lastCenterIdxRef.current = nextIdx;
          setCenterIdx(nextIdx);
        }
      });
    }

    if (!dragState.current.active && mountedRef.current) {
      clearTimeout(snapTimerRef.current);
      snapTimerRef.current = setTimeout(snapToNearest, 140);
    }
  };

  useEffect(() => {
    if (variant === 'composer') return undefined;
    centerCardByIdx(INITIAL_CENTER_INDEX, 'instant');
    lastCenterIdxRef.current = INITIAL_CENTER_INDEX;
    setCenterIdx(INITIAL_CENTER_INDEX);
    const readyTimer = setTimeout(() => {
      mountedRef.current = true;
    }, 60);
    return () => {
      clearTimeout(readyTimer);
      clearTimeout(snapTimerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [variant]);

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
    el.scrollLeft = dragState.current.startScrollLeft - delta * 1.1;
  };

  const stopDragging = () => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    setIsDragging(false);
    snapToNearest();
  };

  const stepReel = (dir) => {
    if (variant === 'composer') {
      const el = railRef.current;
      if (!el) return;
      el.scrollBy({ left: dir * 260, behavior: getScrollBehavior('smooth') });
      return;
    }
    const nextIdx = Math.max(2, Math.min(LOOP_ITEMS.length - 3, centerIdx + dir));
    centerCardByIdx(nextIdx, 'smooth');
  };

  if (variant === 'composer') {
    return (
      <div className="w-full max-w-4xl mx-auto relative">
        <div className="flex items-center justify-between px-1 mb-3">
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#a1a6b3]">
            Style Templates · Scroll to explore
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {composerItems.map((item) => {
            const thumb = thumbs[item.id];
            const styleTag = `@${item.title.replace(/[^a-zA-Z0-9]/g, '')}`;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect?.(`${styleTag} ${item.prompt}`, { ...item, styleTag });
                }}
                className="group relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-white/12 hover:border-[#ead191]/65 transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 text-left cursor-pointer shadow-lg"
              >
                {thumb && (
                  <img
                    src={thumb}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/40 to-black/10 p-3.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/60 border border-white/15 text-[#ead191]">
                      {item.tag}
                    </span>
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#8429ff]/30 border border-[#8429ff]/50 text-[#e2ccff]">
                      {styleTag}
                    </span>
                  </div>
                  <div>
                    <div className="font-athletic text-sm text-white leading-tight">
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-white/75 line-clamp-1">
                      {item.prompt}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1440px] mx-auto px-10 lg:px-14 xl:px-16 relative">
      <button
        type="button"
        onClick={() => stepReel(-1)}
        aria-label="Previous template"
        className="hidden lg:grid place-items-center absolute left-4 xl:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#161820]/90 border border-white/20 text-white hover:bg-white hover:text-[#141519] shadow-xl transition-colors cursor-pointer"
      >
        <ChevronLeft size={18} />
      </button>

      <button
        type="button"
        onClick={() => stepReel(1)}
        aria-label="Next template"
        className="hidden lg:grid place-items-center absolute right-8 xl:right-10 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#161820]/90 border border-white/20 text-white hover:bg-white hover:text-[#141519] shadow-xl transition-colors cursor-pointer"
      >
        <ChevronRight size={18} />
      </button>

      {/* 5-Visible Desktop Carousel Strip */}
      <div
        ref={railRef}
        onScroll={syncCenterAndLoop}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
        className={`no-scrollbar flex items-center gap-3 lg:gap-4 overflow-x-auto py-8 px-4 select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {LOOP_ITEMS.map((item, idx) => {
          const dist = Math.abs(idx - centerIdx);
          const isCenter = dist === 0;
          const isInner = dist === 1;
          const thumb = thumbs[item.id];

          const tierClass = isCenter
            ? 'z-30 scale-[1.12] opacity-100 border-white/80 shadow-[0_28px_70px_-14px_rgba(0,0,0,0.92),0_0_34px_-10px_rgba(132,41,255,0.45)]'
            : isInner
              ? 'z-20 scale-[0.90] opacity-75 border-white/20 hover:opacity-95 hover:scale-[0.94]'
              : 'z-10 scale-[0.78] opacity-45 border-white/10 hover:opacity-80 hover:scale-[0.84]';

          return (
            <button
              key={`${item.id}-${idx}`}
              type="button"
              onClick={() => {
                if (dragState.current.moved) return;
                centerCardByIdx(idx, 'smooth');
                if (onSelect) onSelect(item.prompt);
              }}
              className={`group relative w-[200px] sm:w-[215px] lg:w-[202px] xl:w-[224px] aspect-[10/13] shrink-0 rounded-3xl overflow-hidden border transition-[transform,opacity,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity] text-left cursor-pointer ${tierClass}`}
            >
              {thumb && (
                <img
                  src={thumb}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              )}

              <div className="absolute top-3 right-3">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold text-white border border-white/15">
                  {isCenter ? <Check size={11} className="text-[#ead191]" /> : <Play size={10} fill="white" />}
                  {isCenter ? 'Use Preset' : 'Select'}
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/95 via-black/65 to-transparent">
                <div className="font-mono text-[10px] uppercase tracking-wider text-white/75">{item.tag}</div>
                <div className="font-athletic text-sm xl:text-base text-white tracking-wide mt-0.5 leading-tight">
                  {item.title}
                </div>
                <div className="mt-1 text-[11px] text-white/70 line-clamp-1">{item.prompt}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
