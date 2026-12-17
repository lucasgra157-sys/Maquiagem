export const TAU = Math.PI * 2;

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const sm = (t: number, a: number, b: number) => {
  const x = clamp((t - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};
export const eoC = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const eiC = (t: number) => Math.pow(clamp(t, 0, 1), 3);
export const eio = (t: number) => {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
export const eoB = (t: number) => {
  const k = clamp(t, 0, 1);
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
};
export const fract = (x: number) => x - Math.floor(x);
export const h2 = (a: number, b: number) => fract(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hexRgb(h: string): [number, number, number] {
  let clean = h.replace('#', '');
  if (clean.length === 3) clean = clean.split('').map((c) => c + c).join('');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function mix(h1: string, h2c: string, t: number): string {
  const a = hexRgb(h1);
  const b = hexRgb(h2c);
  return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
}

export function rgba(h: string, a: number): string {
  const c = hexRgb(h);
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}

export function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rad, y);
  c.arcTo(x + w, y, x + w, y + h, rad);
  c.arcTo(x + w, y + h, x, y + h, rad);
  c.arcTo(x, y + h, x, y, rad);
  c.arcTo(x, y, x + w, y, rad);
  c.closePath();
}

export function ell(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), 0, 0, TAU);
}

export function starPath(c: CanvasRenderingContext2D, x: number, y: number, r: number, pts = 5, inner = 0.45) {
  c.beginPath();
  for (let i = 0; i < pts * 2; i++) {
    const rad = i % 2 === 0 ? r : r * inner;
    const a = -Math.PI / 2 + (i * Math.PI) / pts;
    c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  c.closePath();
}

export function heartPath(c: CanvasRenderingContext2D, x: number, y: number, s: number) {
  c.beginPath();
  c.moveTo(x, y + s * 0.32);
  c.bezierCurveTo(x + s * 0.5, y - s * 0.28, x + s * 1.1, y + s * 0.28, x, y + s * 0.95);
  c.bezierCurveTo(x - s * 1.1, y + s * 0.28, x - s * 0.5, y - s * 0.28, x, y + s * 0.32);
  c.closePath();
}

const softCache = new Map<string, HTMLCanvasElement>();
export function softSprite(color: string): HTMLCanvasElement {
  const cached = softCache.get(color);
  if (cached) return cached;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const g = cv.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, rgba(color, 0.95));
  gr.addColorStop(0.55, rgba(color, 0.45));
  gr.addColorStop(1, rgba(color, 0));
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  softCache.set(color, cv);
  return cv;
}

export function soft(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number
) {
  if (alpha <= 0.003 || r <= 0) return;
  c.save();
  c.globalAlpha *= clamp(alpha, 0, 1);
  c.drawImage(softSprite(color), x - r, y - r, r * 2, r * 2);
  c.restore();
}

export function fmtTime(s: number): string {
  const v = Math.max(0, s);
  const m = Math.floor(v / 60);
  const ss = Math.floor(v % 60);
  return m + ':' + String(ss).padStart(2, '0');
}

export const GEO = {
  cx: 540,
  headTop: 462,
  chin: 1052,
  eyeL: { x: 424, y: 806 },
  eyeR: { x: 656, y: 806 },
  eyeHW: 62,
  eyeUp: 52,
  eyeDn: 34,
  irisR: 44,
  browY: 706,
  nose: { x: 540, y: 884 },
  mouth: { x: 540, y: 948, hw: 46 },
  cheekL: { x: 372, y: 900 },
  cheekR: { x: 708, y: 900 },
  cheekR_: 56,
  earL: { x: 250, y: 832 },
  earR: { x: 830, y: 832 },
  neck: { x: 540, top: 1012, bot: 1148, w: 86 },
  shoulderL: { x: 404, y: 1176 },
  shoulderR: { x: 676, y: 1176 },
  handL: { x: 392, y: 1438 },
  handR: { x: 688, y: 1438 },
  waistY: 1330,
  crown: { x: 540, y: 436 },
};

export function facePath(c: CanvasRenderingContext2D) {
  c.beginPath();
  c.moveTo(540, 462);
  c.bezierCurveTo(702, 462, 830, 572, 832, 762);
  c.bezierCurveTo(834, 908, 738, 1042, 540, 1052);
  c.bezierCurveTo(342, 1042, 246, 908, 248, 762);
  c.bezierCurveTo(250, 572, 378, 462, 540, 462);
  c.closePath();
}
