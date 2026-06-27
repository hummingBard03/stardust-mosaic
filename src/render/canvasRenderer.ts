import { Shape } from '../core/types';

interface GradDef { id: string; stops: { offset: number; color: string }[] }

export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;
  private grads = new Map<string, CanvasGradient>();

  constructor(canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
  }

  setGradients(defs: GradDef[], canvasH: number) {
    this.grads.clear();
    for (const def of defs) {
      const g = this.ctx.createLinearGradient(0, 0, 0, canvasH);
      for (const s of def.stops) g.addColorStop(s.offset, s.color);
      this.grads.set(def.id, g);
    }
  }

  clear(w: number, h: number) { this.ctx.clearRect(0, 0, w, h); }

  drawShapes(shapes: Shape[]) { for (const s of shapes) this.draw(s); }

  private draw(shape: Shape) {
    const ctx = this.ctx;
    const saved = ctx.globalAlpha;
    if (shape.opacity !== undefined) ctx.globalAlpha = shape.opacity;

    switch (shape.type) {
      case 'circle':
        ctx.beginPath();
        ctx.arc(shape.cx, shape.cy, shape.r, 0, Math.PI * 2);
        ctx.fillStyle = shape.fill; ctx.fill();
        if (shape.stroke) { ctx.strokeStyle = shape.stroke; ctx.lineWidth = shape.strokeWidth ?? 1; ctx.stroke(); }
        break;
      case 'star': {
        const p = new Path2D(shape.d);
        ctx.fillStyle = shape.fill; ctx.fill(p);
        if (shape.stroke) { ctx.strokeStyle = shape.stroke; ctx.lineWidth = shape.strokeWidth ?? 1; ctx.stroke(p); }
        break;
      }
      case 'path': {
        const p = new Path2D(shape.d);
        if (shape.fill && shape.fill !== 'none') { ctx.fillStyle = shape.fill; ctx.fill(p); }
        if (shape.stroke) {
          ctx.strokeStyle = shape.stroke;
          ctx.lineWidth = shape.strokeWidth ?? 1;
          if (shape.strokeLinecap) ctx.lineCap = shape.strokeLinecap as CanvasLineCap;
          if (shape.strokeLinejoin) ctx.lineJoin = shape.strokeLinejoin as CanvasLineJoin;
          ctx.stroke(p);
          ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
        }
        break;
      }
      case 'line':
        ctx.beginPath(); ctx.moveTo(shape.x1, shape.y1); ctx.lineTo(shape.x2, shape.y2);
        ctx.strokeStyle = shape.stroke; ctx.lineWidth = shape.strokeWidth; ctx.stroke();
        break;
      case 'rect': {
        const fill = shape.fillId ? (this.grads.get(shape.fillId) ?? shape.fill) : shape.fill;
        ctx.fillStyle = fill as string;
        ctx.fillRect(shape.x, shape.y, shape.width, shape.height);
        break;
      }
      case 'group':
        for (const s of shape.shapes) this.draw(s);
        break;
    }
    ctx.globalAlpha = saved;
  }
}
