import { BlobCircle } from './types';
import { RNG } from './prng';

export interface Mask {
  randomPointInside(rng: RNG): { x: number; y: number };
  contains(p: { x: number; y: number }): boolean;
  coverage(p: { x: number; y: number }, r: number): number;
  bounds(): { x: number; y: number; w: number; h: number };
}

function d2(ax: number, ay: number, bx: number, by: number) {
  return (ax - bx) ** 2 + (ay - by) ** 2;
}

export class BlobUnionMask implements Mask {
  constructor(private blobs: BlobCircle[]) {}

  contains(p: { x: number; y: number }) {
    return this.blobs.some(b => d2(p.x, p.y, b.x, b.y) <= b.r * b.r);
  }

  randomPointInside(rng: RNG) {
    const total = this.blobs.reduce((s, b) => s + Math.PI * b.r * b.r, 0);
    let t = rng() * total;
    let chosen = this.blobs[0];
    for (const b of this.blobs) {
      t -= Math.PI * b.r * b.r;
      if (t <= 0) { chosen = b; break; }
    }
    for (let i = 0; i < 100; i++) {
      const a = rng() * Math.PI * 2;
      const r = Math.sqrt(rng()) * chosen.r;
      const p = { x: chosen.x + r * Math.cos(a), y: chosen.y + r * Math.sin(a) };
      if (this.contains(p)) return p;
    }
    return { x: chosen.x, y: chosen.y };
  }

  coverage(p: { x: number; y: number }, r: number) {
    let inside = 0;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      if (this.contains({ x: p.x + r * Math.cos(a), y: p.y + r * Math.sin(a) })) inside++;
    }
    return inside / 8;
  }

  bounds() {
    if (!this.blobs.length) return { x: 0, y: 0, w: 0, h: 0 };
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const b of this.blobs) {
      x0 = Math.min(x0, b.x - b.r); y0 = Math.min(y0, b.y - b.r);
      x1 = Math.max(x1, b.x + b.r); y1 = Math.max(y1, b.y + b.r);
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
}
