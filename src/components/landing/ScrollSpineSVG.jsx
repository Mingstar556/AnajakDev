import { forwardRef } from 'react';

export const ScrollSpineSVG = forwardRef(function ScrollSpineSVG(_, pathRef) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none hidden xl:block absolute inset-0 z-10 overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 1400"
        preserveAspectRatio="none"
        className="w-full h-full opacity-55"
      >
        <defs>
          <linearGradient id="anajak-spine-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8429ff" />
            <stop offset="35%" stopColor="#22e56b" />
            <stop offset="70%" stopColor="#ead191" />
            <stop offset="100%" stopColor="#7c8cff" />
          </linearGradient>
        </defs>
        <path
          ref={pathRef}
          d="M 720 0 C 1220 140, 220 260, 720 400 C 1240 540, 240 660, 720 800 C 1220 940, 220 1080, 720 1240 C 1020 1320, 720 1370, 720 1400"
          fill="none"
          stroke="url(#anajak-spine-grad)"
          strokeWidth="2"
          strokeOpacity="0.35"
          vectorEffect="non-scaling-stroke"
          style={{ willChange: 'stroke-dashoffset' }}
        />
      </svg>
    </div>
  );
});
