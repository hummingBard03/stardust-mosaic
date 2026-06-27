import { Shape } from '../core/types';

interface GradDef { id: string; stops: { offset: number; color: string }[] }

function q(s: string) { return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }

function shapeToSvg(s: Shape): string {
  const op = s.opacity !== undefined ? ` opacity="${s.opacity}"` : '';
  switch (s.type) {
    case 'circle': {
      const st = s.stroke ? ` stroke="${q(s.stroke)}" stroke-width="${s.strokeWidth ?? 1}"` : '';
      return `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" fill="${q(s.fill)}"${st}${op}/>`;
    }
    case 'star': {
      const st = s.stroke ? ` stroke="${q(s.stroke)}" stroke-width="${s.strokeWidth ?? 1}"` : '';
      return `<path d="${q(s.d)}" fill="${q(s.fill)}"${st}${op}/>`;
    }
    case 'path': {
      const fill = s.fill && s.fill !== 'none' ? `fill="${q(s.fill)}"` : 'fill="none"';
      const lc = s.strokeLinecap ? ` stroke-linecap="${s.strokeLinecap}"` : '';
      const lj = s.strokeLinejoin ? ` stroke-linejoin="${s.strokeLinejoin}"` : '';
      const st = s.stroke ? ` stroke="${q(s.stroke)}" stroke-width="${s.strokeWidth ?? 1}"${lc}${lj}` : '';
      return `<path d="${q(s.d)}" ${fill}${st}${op}/>`;
    }
    case 'line':
      return `<line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="${q(s.stroke)}" stroke-width="${s.strokeWidth}"${op}/>`;
    case 'rect': {
      const fill = s.fillId ? `url(#${s.fillId})` : s.fill;
      return `<rect x="${s.x}" y="${s.y}" width="${s.width}" height="${s.height}" fill="${q(fill)}"${op}/>`;
    }
    case 'group':
      return `<g${op}>\n${s.shapes.map(shapeToSvg).join('\n')}\n</g>`;
  }
}

export function serializeToSvg(shapes: Shape[], w: number, h: number, gradDefs: GradDef[] = []): string {
  const defs = gradDefs.map(d => {
    const stops = d.stops.map(s => `<stop offset="${s.offset}" stop-color="${q(s.color)}"/>`).join('');
    return `<linearGradient id="${d.id}" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">${stops}</linearGradient>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
${defs ? `<defs>\n${defs}\n</defs>\n` : ''}${shapes.map(shapeToSvg).join('\n')}
</svg>`;
}
