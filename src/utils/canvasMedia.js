export function hashPrompt(input) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

export function renderVideoFrame(ctx, w, h, timeSec, config) {
  const seed = hashPrompt(config.prompt || 'anajak studio');
  const progress = (timeSec % config.durationSec) / config.durationSec;
  const phase = progress * Math.PI * 2;

  ctx.save();
  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, w, h);

  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  if (config.cameraMove === 'Push In') {
    scale = 1 + progress * 0.14;
  } else if (config.cameraMove === 'Orbit') {
    scale = 1.08;
    offsetX = Math.sin(phase) * 28;
    offsetY = Math.cos(phase) * 14;
  } else if (config.cameraMove === 'Pan Right') {
    scale = 1.1;
    offsetX = (progress - 0.5) * -60;
  }

  ctx.translate(w / 2 + offsetX, h / 2 + offsetY);
  ctx.scale(scale, scale);
  ctx.translate(-w / 2, -h / 2);

  const hueShift = (seed % 18) - 9;
  const cx = w * (0.45 + 0.12 * Math.sin(phase + (seed % 5)));
  const cy = h * (0.48 + 0.08 * Math.cos(phase * 0.8));

  const radial = ctx.createRadialGradient(cx, cy, 12, cx, cy, w * 0.65);
  radial.addColorStop(0, `hsla(${45 + hueShift}, 78%, 62%, 0.42)`);
  radial.addColorStop(0.35, `hsla(${42 + hueShift}, 65%, 42%, 0.18)`);
  radial.addColorStop(0.75, 'rgba(18, 16, 12, 0.08)');
  radial.addColorStop(1, 'rgba(5, 5, 7, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.16)';
  ctx.lineWidth = 1;
  const horizonY = h * 0.62;
  for (let i = 0; i < 10; i += 1) {
    const t = (i / 10 + progress * 0.5) % 1;
    const y = horizonY + Math.pow(t, 1.8) * (h - horizonY);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  for (let i = -8; i <= 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(w / 2 + i * 26, horizonY);
    ctx.lineTo(w / 2 + i * 165, h);
    ctx.stroke();
  }

  for (let r = 0; r < 3; r += 1) {
    ctx.beginPath();
    const baseY = h * (0.34 + r * 0.12);
    for (let x = 0; x <= w; x += 16) {
      const wave =
        Math.sin(x * 0.008 + phase + r * 1.6 + (seed % 7)) * 42 +
        Math.cos(x * 0.015 - phase * 1.4) * 18;
      if (x === 0) ctx.moveTo(x, baseY + wave);
      else ctx.lineTo(x, baseY + wave);
    }
    ctx.strokeStyle =
      r === 1 ? 'rgba(236, 208, 111, 0.72)' : 'rgba(212, 175, 55, 0.28)';
    ctx.lineWidth = r === 1 ? 2.4 : 1.2;
    ctx.stroke();
  }

  for (let p = 0; p < 34; p += 1) {
    const pSeed = (seed + p * 7919) % 10000;
    const px = ((pSeed % w) + progress * (40 + (p % 5) * 20)) % w;
    const py = (((pSeed * 3) % h) + Math.sin(phase + p) * 24 + h) % h;
    const radius = 1 + (p % 3) * 0.85;
    const alpha = 0.25 + 0.55 * Math.abs(Math.sin(phase + p * 0.7));
    ctx.fillStyle = `rgba(236, 208, 111, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  const vignette = ctx.createLinearGradient(0, 0, 0, h);
  vignette.addColorStop(0, 'rgba(5,5,7,0.55)');
  vignette.addColorStop(0.18, 'rgba(5,5,7,0)');
  vignette.addColorStop(0.82, 'rgba(5,5,7,0)');
  vignette.addColorStop(1, 'rgba(5,5,7,0.72)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(236, 208, 111, 0.85)';
  ctx.font = '500 12px "JetBrains Mono", monospace';
  const tc = `${timeSec.toFixed(2)}s / ${config.durationSec.toFixed(2)}s · ${config.model} · ${config.cameraMove}`;
  ctx.fillText(tc, 20, h - 22);
}

export function renderPhotoCanvas(canvas, prompt, style, variantIndex) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const seed = hashPrompt(`${prompt}_${style}_${variantIndex}`);

  ctx.fillStyle = '#07070a';
  ctx.fillRect(0, 0, w, h);

  const isWarmGold = style === 'Obsidian Gold' || style === 'Product Studio';
  const accentHue = isWarmGold ? 43 + variantIndex * 4 : 36 + (seed % 24);

  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, '#09090d');
  bgGrad.addColorStop(0.55, `hsla(${accentHue}, 32%, 12%, 1)`);
  bgGrad.addColorStop(1, '#050507');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  const orbX = w * (0.28 + (seed % 45) / 100);
  const orbY = h * (0.26 + ((seed >> 3) % 40) / 100);
  const orbR = Math.min(w, h) * (0.26 + (variantIndex % 3) * 0.06);

  const orbGrad = ctx.createRadialGradient(
    orbX - orbR * 0.2,
    orbY - orbR * 0.2,
    orbR * 0.08,
    orbX,
    orbY,
    orbR,
  );
  orbGrad.addColorStop(0, '#fff4cf');
  orbGrad.addColorStop(0.32, '#d4af37');
  orbGrad.addColorStop(0.75, 'rgba(156, 126, 34, 0.24)');
  orbGrad.addColorStop(1, 'rgba(5, 5, 7, 0)');
  ctx.fillStyle = orbGrad;
  ctx.beginPath();
  ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.strokeStyle = 'rgba(236, 208, 111, 0.28)';
  ctx.lineWidth = 1.5;
  const planes = 4 + (variantIndex % 3);
  for (let i = 0; i < planes; i += 1) {
    const rx = ((seed + i * 313) % (w * 0.7)) + w * 0.1;
    const ry = ((seed + i * 521) % (h * 0.6)) + h * 0.15;
    const rw = w * (0.18 + ((i * 7) % 25) / 100);
    const rh = h * (0.22 + ((i * 11) % 30) / 100);
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(212, 175, 55, 0.06)' : 'rgba(5, 5, 7, 0.45)';
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeRect(rx, ry, rw, rh);
  }
  ctx.restore();

  for (let i = 0; i < 24; i += 1) {
    const px = (seed * (i + 3) * 17) % w;
    const py = (seed * (i + 7) * 29) % h;
    const r = 1.5 + (i % 5);
    ctx.fillStyle = `rgba(236, 208, 111, ${(0.12 + (i % 4) * 0.12).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function renderPhotoMotionFrame(ctx, img, w, h, progress, motionMode, intensity) {
  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, w, h);

  const strength = intensity / 100;
  let scale = 1.06;
  let dx = 0;
  let dy = 0;

  if (motionMode === 'Zoom In') {
    scale = 1 + progress * 0.22 * strength;
  } else if (motionMode === 'Pan Left') {
    scale = 1.18;
    dx = (0.5 - progress) * w * 0.14 * strength;
  } else if (motionMode === 'Pan Right') {
    scale = 1.18;
    dx = (progress - 0.5) * w * 0.14 * strength;
  } else {
    scale = 1.12 + Math.sin(progress * Math.PI) * 0.08 * strength;
    dx = Math.sin(progress * Math.PI * 2) * 24 * strength;
    dy = Math.cos(progress * Math.PI * 2) * 12 * strength;
  }

  const imgRatio = img.width / Math.max(1, img.height);
  const canvasRatio = w / h;
  let drawW = w;
  let drawH = h;
  if (imgRatio > canvasRatio) {
    drawH = h;
    drawW = h * imgRatio;
  } else {
    drawW = w;
    drawH = w / imgRatio;
  }

  ctx.save();
  ctx.translate(w / 2 + dx, h / 2 + dy);
  ctx.scale(scale, scale);
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  const phase = progress * Math.PI * 2;
  for (let i = 0; i < 18; i += 1) {
    const px = (i * 97 + progress * 80) % w;
    const py = (i * 53 + Math.sin(phase + i) * 20 + h) % h;
    ctx.fillStyle = 'rgba(236, 208, 111, 0.35)';
    ctx.beginPath();
    ctx.arc(px, py, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export async function recordCanvasToWebm(canvas, drawFrameAt, durationSec) {
  if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
    throw new Error('Video recording is not supported in this browser.');
  }

  const stream = canvas.captureStream(30);
  const candidates = ['video/webm;codecs=vp9', 'video/webm', 'video/mp4'];
  const mime = candidates.find((c) => MediaRecorder.isTypeSupported?.(c)) || '';
  const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
  const chunks = [];
  let rafId = 0;

  const stopTracks = () => {
    stream.getTracks().forEach((t) => t.stop());
  };

  return new Promise((resolve, reject) => {
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = () => {
      cancelAnimationFrame(rafId);
      stopTracks();
      resolve(new Blob(chunks, { type: mime || 'video/webm' }));
    };
    recorder.onerror = (err) => {
      cancelAnimationFrame(rafId);
      stopTracks();
      reject(err);
    };

    recorder.start();
    const start = performance.now();
    const step = () => {
      const elapsed = (performance.now() - start) / 1000;
      if (elapsed >= durationSec) {
        drawFrameAt(durationSec);
        if (recorder.state !== 'inactive') recorder.stop();
        return;
      }
      drawFrameAt(elapsed);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
  });
}

export function createSampleStudioPhotoDataUrl(variant = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  renderPhotoCanvas(
    canvas,
    variant === 0
      ? 'Obsidian monolith reflecting warm studio rim light'
      : 'Golden liquid light waves across dark matte glass',
    'Obsidian Gold',
    variant,
  );
  return canvas.toDataURL('image/png');
}

export function generateSynthSpeechWav(text, pitch = 1) {
  const sampleRate = 22050;
  const duration = Math.min(6, Math.max(1.5, text.trim().length * 0.055));
  const numSamples = Math.floor(sampleRate * duration);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i += 1) {
    const t = i / sampleRate;
    const wordPulse = Math.max(0, Math.sin(t * 7.5));
    const freq = (145 + Math.sin(t * 3.1) * 28) * pitch;
    const sample =
      Math.sin(2 * Math.PI * freq * t) * 0.25 * wordPulse +
      Math.sin(2 * Math.PI * freq * 2 * t) * 0.1 * wordPulse;
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * 32767, true);
  }

  return new Blob([buffer], { type: 'audio/wav' });
}
