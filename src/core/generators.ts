import { Shape, CircleShape, FillParams, BlobCircle, BackgroundConfig, SceneObject,
  MosaicRegionObject, StarScatterObject, ConcentricObject, LightningObject,
  StarburstObject, FlowerObject, SparkleFieldObject } from './types';
import { RNG, pick, lerp, randRange, mulberry32 } from './prng';
import { SpatialHash } from './spatialHash';
import { BlobUnionMask, Mask } from './mask';

// ---- helpers ----------------------------------------------------------------

function circ(cx: number, cy: number, r: number, fill: string, stroke?: string, strokeWidth?: number): CircleShape {
  return { type: 'circle', cx, cy, r: Math.max(0, r), fill, ...(stroke ? { stroke, strokeWidth: strokeWidth ?? 1 } : {}) };
}

export function starPath(cx: number, cy: number, n: number, ro: number, ri: number, rotDeg = -90): string {
  const pts: string[] = [];
  for (let i = 0; i < 2 * n; i++) {
    const r = i % 2 ? ri : ro;
    const a = (rotDeg + (i * 180) / n) * (Math.PI / 180);
    pts.push(`${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`);
  }
  return 'M' + pts.join('L') + 'Z';
}

function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function weightedRadius(rMin: number, rMax: number, weights: number[], rng: RNG) {
  const total = weights.reduce((s, w) => s + w, 0);
  let t = rng() * total;
  for (let i = 0; i < weights.length; i++) {
    t -= weights[i];
    if (t <= 0) {
      const lo = rMin + ((rMax - rMin) * i) / weights.length;
      const hi = rMin + ((rMax - rMin) * (i + 1)) / weights.length;
      return lerp(lo, hi, rng());
    }
  }
  return lerp(rMin, rMax, rng());
}

// ---- circlePack (spatial hash) ----------------------------------------------

interface PC { x: number; y: number; r: number }

export function circlePack(
  mask: Mask,
  params: { count: number; rMin: number; rMax: number; sizeWeights: number[]; overlap: number },
  rng: RNG,
): PC[] {
  const { count, rMin, rMax, sizeWeights, overlap } = params;
  const placed: PC[] = [];
  const grid = new SpatialHash<PC>(rMax * 2);
  let att = 0;

  while (placed.length < count && att++ < count * 80) {
    const p = mask.randomPointInside(rng);
    let r = weightedRadius(rMin, rMax, sizeWeights, rng);

    for (const q of grid.near(p, r + rMax)) {
      const d = dist(p, q);
      if (d < (r + q.r) * overlap) {
        r = d / overlap - q.r;
        if (r < rMin * 0.7) { r = 0; break; }
      }
    }
    if (r < rMin * 0.7) continue;

    const cov = mask.coverage(p, r);
    if (cov < 0.75) r *= 0.7;
    if (r < rMin * 0.7 || !mask.contains(p)) continue;

    const c: PC = { x: p.x, y: p.y, r };
    placed.push(c); grid.insert(c);
  }
  return placed;
}

// ---- drawDonuts -------------------------------------------------------------

export function drawDonuts(circles: PC[], params: FillParams, rng: RNG): Shape[] {
  const { palette, innerPalette, innerProb, rMin } = params;
  const big = rMin * 2.5;
  const out: Shape[] = [];

  for (const { x, y, r } of circles) {
    out.push(circ(x, y, r, pick(palette, rng)));
    if (r > big && rng() < innerProb) {
      out.push(circ(x, y, r * lerp(0.45, 0.62, rng()), pick(innerPalette, rng)));
      if (r > big * 1.6 && rng() < 0.45)
        out.push(circ(x, y, r * lerp(0.16, 0.28, rng()), pick(['#ffffff', ...innerPalette], rng)));
    }
  }
  return out;
}

// ---- halo -------------------------------------------------------------------

export function halo(blobs: BlobCircle[], colors: string[], rng: RNG): Shape[] {
  const out: Shape[] = [];
  for (const b of blobs) {
    const steps = Math.floor((2 * Math.PI * b.r) / 9);
    for (let i = 0; i < steps; i++) {
      if (rng() > 0.6) continue;
      const a = (i / steps) * Math.PI * 2 + rng() * 0.3;
      const rad = b.r + lerp(-4, 4, rng());
      out.push(circ(b.x + rad * Math.cos(a), b.y + rad * Math.sin(a), lerp(2, 5, rng()), pick(colors, rng)));
    }
  }
  return out;
}

// ---- starScatter ------------------------------------------------------------

export function starScatter(
  area: { cx: number; cy: number; spread: number },
  count: number, colors: string[], sizeRange: [number, number], points: number[], rng: RNG,
): Shape[] {
  const out: Shape[] = [];
  for (let i = 0; i < count; i++) {
    const a = rng() * Math.PI * 2;
    const rad = Math.sqrt(rng()) * area.spread;
    const cx = area.cx + rad * Math.cos(a);
    const cy = area.cy + rad * Math.sin(a);
    const ro = randRange(sizeRange[0], sizeRange[1], rng);
    const n = pick(points, rng);
    out.push({ type: 'star', d: starPath(cx, cy, n, ro, ro * lerp(0.35, 0.55, rng()), rng() * 360), fill: pick(colors, rng) });
  }
  return out;
}

// ---- concentric -------------------------------------------------------------

export function concentric(cx: number, cy: number, r0: number, colors: string[], rng: RNG): Shape[] {
  const out: Shape[] = [];
  let r = r0, ci = 0;
  while (r > 3) {
    out.push(circ(cx, cy, r, colors[ci % colors.length], colors[(ci + 1) % colors.length], 1.5));
    r *= lerp(0.7, 0.82, rng()); ci++;
  }
  return out;
}

// ---- starburst --------------------------------------------------------------

export function starburst(cx: number, cy: number, R: number, c1: string, c2: string): Shape[] {
  return [
    { type: 'star', d: starPath(cx, cy, 12, R,       R * 0.45),      fill: c1 },
    { type: 'star', d: starPath(cx, cy, 12, R * 0.8, R * 0.32, -75), fill: c2 },
    { type: 'star', d: starPath(cx, cy, 5,  R * 0.38, R * 0.16),     fill: c1 },
  ];
}

// ---- lightning --------------------------------------------------------------

export function lightning(pts: [number, number][], width: number, rng: RNG): Shape[] {
  if (pts.length < 2) return [];
  const d = 'M' + pts.map(([x, y]) => `${x},${y}`).join('L');
  const out: Shape[] = [
    { type: 'path', d, fill: 'none', stroke: '#ffe08a', strokeWidth: width * 2.5, opacity: 0.25, strokeLinecap: 'round', strokeLinejoin: 'round' },
    { type: 'path', d, fill: 'none', stroke: '#ffd65a', strokeWidth: width,        strokeLinecap: 'round', strokeLinejoin: 'round' },
    { type: 'path', d, fill: 'none', stroke: '#ffffff', strokeWidth: width * 0.3,  strokeLinecap: 'round', strokeLinejoin: 'round' },
  ];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const seg = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    const steps = Math.max(2, Math.floor(seg / 22));
    for (let s = 0; s <= steps; s++) {
      if (rng() > 0.5) continue;
      const t = s / steps;
      const cx = lerp(x1, x2, t) + randRange(-width, width, rng);
      const cy = lerp(y1, y2, t) + randRange(-width, width, rng);
      const ro = randRange(3, 8, rng);
      out.push({ type: 'star', d: starPath(cx, cy, 5, ro, ro * 0.4, rng() * 360), fill: '#ffd65a' });
    }
  }
  return out;
}

// ---- flower -----------------------------------------------------------------

export function flower(cx: number, cy: number, petalR: number, petal: string, center: string): Shape[] {
  const out: Shape[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    out.push(circ(cx + petalR * Math.cos(a), cy + petalR * Math.sin(a), petalR, petal));
  }
  out.push(circ(cx, cy, petalR * 0.55, center));
  return out;
}

// ---- sparkleField -----------------------------------------------------------

export function sparkleField(w: number, h: number, count: number, colors: string[], sizeRange: [number, number], rng: RNG): Shape[] {
  const out: Shape[] = [];
  for (let i = 0; i < count; i++) {
    const cx = rng() * w, cy = rng() * h;
    const ro = randRange(sizeRange[0], sizeRange[1], rng);
    const n = rng() < 0.5 ? 4 : 6;
    out.push({ type: 'star', d: starPath(cx, cy, n, ro, ro * 0.25, rng() * 360), fill: pick(colors, rng) });
  }
  return out;
}

// ---- background -------------------------------------------------------------

const STREAK_COLORS = ['rgba(255,240,180,0.18)', 'rgba(255,220,100,0.12)', 'rgba(200,160,50,0.15)'];

export function background(cfg: BackgroundConfig, W: number, H: number, rng: RNG): Shape[] {
  const out: Shape[] = [];
  const { preset } = cfg;

  if (preset === 'goldleaf') {
    out.push({ type: 'rect', x: 0, y: 0, width: W, height: H, fill: '#c9933a', fillId: 'bg-grad' });
    if (cfg.streaks !== false)
      for (let i = 0; i < 18; i++)
        out.push({ type: 'rect', x: rng() * W, y: 0, width: randRange(W * 0.1, W * 0.4, rng), height: H, fill: pick(STREAK_COLORS, rng) });
  } else if (preset === 'sky') {
    out.push({ type: 'rect', x: 0, y: 0, width: W, height: H, fill: '#73c0ef', fillId: 'bg-grad' });
    out.push(circ(W * 0.75, H * 0.12, 70, '#fffde0'));
    out.push(circ(W * 0.75, H * 0.12, 55, '#fff8a0'));
    for (let i = 0; i < 4; i++)
      out.push(...concentric(randRange(100, W - 100, rng), randRange(80, H * 0.3, rng), randRange(40, 100, rng), ['#ffffff', '#f0f8ff', '#e0f0fa'], rng));
  } else if (preset === 'night') {
    out.push({ type: 'rect', x: 0, y: 0, width: W, height: H, fill: '#0a0a1a', fillId: 'bg-grad' });
    out.push(circ(W * 0.8, H * 0.1, 60, '#fffde0'));
    out.push(circ(W * 0.8 + 20, H * 0.1 - 10, 52, '#0d1842'));
    for (let i = 0; i < 120; i++)
      out.push(circ(rng() * W, rng() * H * 0.5, randRange(0.5, 2.5, rng), '#ffffff'));
  } else {
    const cols = cfg.gradient ?? ['#aee0fa', '#3f9fe0'];
    out.push({ type: 'rect', x: 0, y: 0, width: W, height: H, fill: cols[0], fillId: 'bg-grad' });
  }
  return out;
}

export function backgroundGradDef(cfg: BackgroundConfig): { id: string; stops: { offset: number; color: string }[] } | null {
  if (cfg.preset === 'goldleaf') return { id: 'bg-grad', stops: [{ offset: 0, color: '#e7c14f' }, { offset: 0.5, color: '#d8a93b' }, { offset: 1, color: '#b88a2c' }] };
  if (cfg.preset === 'sky')     return { id: 'bg-grad', stops: [{ offset: 0, color: '#aee0fa' }, { offset: 1, color: '#3f9fe0' }] };
  if (cfg.preset === 'night')   return { id: 'bg-grad', stops: [{ offset: 0, color: '#0a0a1a' }, { offset: 1, color: '#0d0d2e' }] };
  const cols = cfg.gradient ?? ['#aee0fa', '#3f9fe0'];
  return { id: 'bg-grad', stops: [{ offset: 0, color: cols[0] }, { offset: 1, color: cols[cols.length - 1] }] };
}

// ---- scene dispatcher -------------------------------------------------------

export function generateObject(obj: SceneObject, W: number, H: number): Shape[] {
  if (obj.hidden) return [];
  const seed = 'seed' in obj ? obj.seed : 0;
  const rng = mulberry32(seed);

  switch (obj.type) {
    case 'mosaicRegion': {
      const o = obj as MosaicRegionObject;
      const mask = new BlobUnionMask(o.mask.blobs);
      const { w, h } = mask.bounds();
      const count = Math.max(20, Math.floor((w * h) / (Math.PI * o.fill.rMax * o.fill.rMax * 0.9)));
      const circles = circlePack(mask, { count, ...o.fill }, rng);
      const shapes = drawDonuts(circles, o.fill, rng);
      if (o.fill.halo.on) shapes.push(...halo(o.mask.blobs, o.fill.halo.colors, rng));
      return shapes;
    }
    case 'starScatter': {
      const o = obj as StarScatterObject;
      return starScatter(o.area, o.count, o.colors, o.sizeRange, o.points, rng);
    }
    case 'concentric': {
      const o = obj as ConcentricObject;
      return concentric(o.x, o.y, o.r0, o.colors, rng);
    }
    case 'lightning': {
      const o = obj as LightningObject;
      return lightning(o.path, o.width, rng);
    }
    case 'starburst': {
      const o = obj as StarburstObject;
      return starburst(o.x, o.y, o.R, o.c1, o.c2);
    }
    case 'flower': {
      const o = obj as FlowerObject;
      return flower(o.x, o.y, o.petalR, o.petal, o.center);
    }
    case 'sparkleField': {
      const o = obj as SparkleFieldObject;
      return sparkleField(W, H, o.count, o.colors, o.sizeRange, rng);
    }
    default: return [];
  }
}
