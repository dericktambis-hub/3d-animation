import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function toTexture(canvas, repeatX = 1, repeatY = 1, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createBrickTexture(baseColor = '#c75d45', mortarColor = '#e6d6c3', repeatX = 2, repeatY = 2) {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = mortarColor;
  ctx.fillRect(0, 0, 256, 256);
  const rows = 8;
  const cols = 4;
  const bh = 256 / rows;
  const bw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const shade = ((r * 7 + col * 13) % 5) * 4 - 8;
      ctx.fillStyle = shiftColor(baseColor, shade);
      ctx.fillRect(col * bw + offset + 3, r * bh + 3, bw - 6, bh - 6);
    }
  }
  return toTexture(c, repeatX, repeatY);
}

export function createAsphaltTexture(repeatX = 4, repeatY = 4) {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#40454f';
  ctx.fillRect(0, 0, 256, 256);
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 2600; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const v = 52 + Math.floor(rand() * 28);
    ctx.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
    ctx.fillRect(x, y, 2, 2);
  }
  return toTexture(c, repeatX, repeatY);
}

export function createSidewalkTexture(repeatX = 4, repeatY = 4) {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#d8d3c8';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#b4aea1';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  let seed = 99;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(120,115,105,0.14)';
    ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
  }
  return toTexture(c, repeatX, repeatY);
}

export function createAwningTexture(colorA = '#d9483b', colorB = '#fff5e8') {
  const [c, ctx] = makeCanvas(256, 128);
  const stripes = 8;
  const sw = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fillRect(i * sw, 0, sw, 128);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.fillRect(0, 110, 256, 18);
  return toTexture(c, 2, 1);
}

export function createWoodTexture(baseColor = '#b77b48', repeatX = 1, repeatY = 1) {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = 'rgba(70,35,10,0.16)';
    ctx.fillRect(0, y, 256, 2);
    for (let g = 0; g < 6; g++) {
      ctx.fillStyle = 'rgba(255,220,180,0.09)';
      ctx.fillRect(0, y + 6 + g * 4, 256, 1);
    }
  }
  return toTexture(c, repeatX, repeatY);
}

export function createSignTexture(title, subtitle = '', bg = '#27303f', fg = '#fff4e0', accent = '#f5a623') {
  const [c, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = fg;
  ctx.font = '900 48px "DejaVu Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, subtitle ? 64 : 82);
  if (subtitle) {
    ctx.fillStyle = accent;
    ctx.font = '700 24px "DejaVu Sans", Arial, sans-serif';
    ctx.fillText(subtitle, 256, 118);
  }
  return toTexture(c, 1, 1);
}

export function createVanGraphicTexture() {
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#f8f9fb';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#f28c28';
  ctx.fillRect(0, 178, 512, 46);
  ctx.fillStyle = '#2d936c';
  ctx.fillRect(0, 224, 512, 14);
  ctx.fillStyle = '#1e2736';
  ctx.font = '900 50px "DejaVu Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MAPLE FRESH', 256, 108);
  ctx.fillStyle = '#e06d1a';
  ctx.font = '800 24px "DejaVu Sans", Arial, sans-serif';
  ctx.fillText('LOCAL BAKERY DELIVERY', 256, 148);
  return toTexture(c, 1, 1);
}

export function createChalkboardMenuTexture() {
  const [c, ctx] = makeCanvas(256, 384);
  ctx.fillStyle = '#7b4d2b';
  ctx.fillRect(0, 0, 256, 384);
  ctx.fillStyle = '#232b29';
  ctx.fillRect(16, 16, 224, 352);
  ctx.fillStyle = '#fff5dc';
  ctx.font = '900 30px "DejaVu Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MAPLE', 128, 72);
  ctx.fillText('BAKERY', 128, 108);
  ctx.strokeStyle = '#f4b942';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(46, 130); ctx.lineTo(210, 130); ctx.stroke();
  ctx.font = '700 22px "DejaVu Sans", Arial, sans-serif';
  ctx.fillStyle = '#ffd98e';
  ctx.fillText('FRESH COFFEE', 128, 185);
  ctx.fillText('CROISSANTS', 128, 225);
  ctx.fillText('OPEN 7 AM', 128, 285);
  return toTexture(c, 1, 1);
}

export function createSkyGradientTexture() {
  const [c, ctx] = makeCanvas(32, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#4a98e8');
  g.addColorStop(0.45, '#89c8f7');
  g.addColorStop(0.75, '#d6eeff');
  g.addColorStop(1.0, '#f5efe0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 512);
  return toTexture(c, 1, 1);
}

function shiftColor(hex, delta) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (n & 255) + delta));
  return `rgb(${r},${g},${b})`;
}
