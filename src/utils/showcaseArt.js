// Procedural rich 2D studio art, human posing silhouettes, and editorial scenes

export const BACKGROUND_GALLERY = [
  {
    id: '2d-graphic',
    tag: '2D ILLUSTRATION · 16:9',
    title: 'Neon Horizon 2D',
    mode: '2d-city',
  },
  {
    id: 'human-pose',
    tag: 'HUMAN POSE · RIM LIGHT',
    title: 'Studio Figure Study',
    mode: 'human-pose',
  },
  {
    id: 'editorial-arch',
    tag: 'ARCHITECTURAL · 4-UP',
    title: 'Solstice Atrium',
    mode: 'atrium',
  },
  {
    id: 'kinetic-dancer',
    tag: 'MOTION · CONTRAPPOSTO',
    title: 'Amber Silhouette',
    mode: 'dancer',
  },
];

function drawArtwork(canvas, mode) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  if (mode === '2d-city') {
    // Rich 2D flat-shaded graphic art with bold sun disc & layered ink horizon
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#1e1638');
    sky.addColorStop(0.55, '#7c2ae8');
    sky.addColorStop(1, '#ff6a4d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Sun disc
    ctx.fillStyle = '#ffd447';
    ctx.beginPath();
    ctx.arc(w * 0.52, h * 0.44, w * 0.24, 0, Math.PI * 2);
    ctx.fill();

    // Stripes cutting the sun (2D poster effect)
    ctx.fillStyle = '#7c2ae8';
    for (let i = 0; i < 4; i += 1) {
      ctx.fillRect(w * 0.2, h * (0.48 + i * 0.055), w * 0.65, h * 0.018);
    }

    // Layered 2D mountain & skyline silhouettes
    ctx.fillStyle = '#141122';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.lineTo(w * 0.22, h * 0.56);
    ctx.lineTo(w * 0.44, h * 0.68);
    ctx.lineTo(w * 0.7, h * 0.52);
    ctx.lineTo(w, h * 0.7);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Geometric foreground framing bars
    ctx.fillStyle = '#090910';
    ctx.fillRect(w * 0.1, h * 0.68, w * 0.14, h * 0.32);
    ctx.fillRect(w * 0.74, h * 0.62, w * 0.16, h * 0.38);
  } else if (mode === 'human-pose') {
    // Expressive human posing silhouette in dramatic studio rim light
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, 10, w * 0.5, h * 0.42, w * 0.75);
    bg.addColorStop(0, '#ead191');
    bg.addColorStop(0.32, '#8b4628');
    bg.addColorStop(0.7, '#211829');
    bg.addColorStop(1, '#0e0e14');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Rim-lit studio backdrop circle
    ctx.strokeStyle = 'rgba(255, 224, 150, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.42, w * 0.34, 0, Math.PI * 2);
    ctx.stroke();

    // Stylized human posing figure (head tilted, one arm raised, contrapposto torso)
    ctx.fillStyle = '#0d0d13';
    // Head
    ctx.beginPath();
    ctx.ellipse(w * 0.51, h * 0.27, w * 0.068, h * 0.072, -0.14, 0, Math.PI * 2);
    ctx.fill();
    // Raised arm behind head
    ctx.beginPath();
    ctx.moveTo(w * 0.45, h * 0.39);
    ctx.quadraticCurveTo(w * 0.3, h * 0.26, w * 0.48, h * 0.17);
    ctx.lineTo(w * 0.51, h * 0.21);
    ctx.quadraticCurveTo(w * 0.37, h * 0.28, w * 0.47, h * 0.43);
    ctx.closePath();
    ctx.fill();
    // Torso & draped shoulder coat
    ctx.beginPath();
    ctx.moveTo(w * 0.43, h * 0.38);
    ctx.lineTo(w * 0.61, h * 0.37);
    ctx.quadraticCurveTo(w * 0.68, h * 0.64, w * 0.62, h * 0.98);
    ctx.lineTo(w * 0.37, h * 0.98);
    ctx.quadraticCurveTo(w * 0.36, h * 0.62, w * 0.43, h * 0.38);
    ctx.closePath();
    ctx.fill();

    // Warm rim edge highlight along shoulder & face
    ctx.strokeStyle = '#ffd46b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.56, h * 0.22);
    ctx.quadraticCurveTo(w * 0.59, h * 0.3, w * 0.61, h * 0.37);
    ctx.stroke();
  } else if (mode === 'dancer') {
    // Dynamic mid-motion studio pose on vivid cobalt & chartreuse ground
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0f2847');
    grad.addColorStop(0.6, '#1c4f6e');
    grad.addColorStop(1, '#0c121a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Light floor sweep
    ctx.fillStyle = 'rgba(34, 229, 107, 0.16)';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.86, w * 0.4, h * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expressive dancer silhouette
    ctx.fillStyle = '#0a0e14';
    ctx.beginPath();
    ctx.arc(w * 0.53, h * 0.24, w * 0.055, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.48, h * 0.31);
    ctx.lineTo(w * 0.6, h * 0.33);
    ctx.lineTo(w * 0.72, h * 0.56);
    ctx.lineTo(w * 0.62, h * 0.62);
    ctx.lineTo(w * 0.55, h * 0.85);
    ctx.lineTo(w * 0.46, h * 0.85);
    ctx.lineTo(w * 0.49, h * 0.56);
    ctx.lineTo(w * 0.32, h * 0.75);
    ctx.lineTo(w * 0.27, h * 0.7);
    ctx.closePath();
    ctx.fill();

    // Emerald rim arc
    ctx.strokeStyle = '#22e56b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.48, w * 0.36, -0.5, 1.4);
    ctx.stroke();
  } else {
    // Brutalist architectural sunlit atrium
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#231f2e');
    bg.addColorStop(1, '#121319');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Sun shaft diagonal
    ctx.fillStyle = 'rgba(234, 209, 145, 0.22)';
    ctx.beginPath();
    ctx.moveTo(w * 0.15, 0);
    ctx.lineTo(w * 0.48, 0);
    ctx.lineTo(w * 0.95, h);
    ctx.lineTo(w * 0.45, h);
    ctx.closePath();
    ctx.fill();

    // Archway frame
    ctx.fillStyle = '#0e0f14';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h);
    ctx.lineTo(w * 0.78, h);
    ctx.lineTo(w * 0.78, h * 0.46);
    ctx.arc(w * 0.5, h * 0.46, w * 0.28, 0, Math.PI, true);
    ctx.lineTo(w * 0.22, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
  }
}

let cachedGallery = null;

export function generateShowcaseGallery() {
  if (typeof document === 'undefined') return {};
  if (cachedGallery) return cachedGallery;
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 420;
  const out = {};
  BACKGROUND_GALLERY.forEach((item) => {
    drawArtwork(canvas, item.mode);
    out[item.id] = canvas.toDataURL('image/webp', 0.88);
  });
  cachedGallery = out;
  return out;
}
