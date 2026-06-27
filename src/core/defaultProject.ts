import { ProjectDoc } from './types';
import { GOLDLEAF } from './palettes';

export function createDefaultProject(): ProjectDoc {
  return {
    version: 1,
    canvas: { w: 1280, h: 1600 },
    background: { preset: 'goldleaf', streaks: true },
    globalSeed: 42,
    objects: [
      {
        id: 'cat-body', type: 'mosaicRegion', seed: 1234, hidden: false, locked: false,
        mask: { kind: 'blobUnion', blobs: [
          { x: 640, y: 900, r: 260 },
          { x: 640, y: 620, r: 180 },
          { x: 540, y: 480, r: 80 },
          { x: 740, y: 480, r: 80 },
        ]},
        fill: {
          palette: GOLDLEAF.catFill, innerPalette: GOLDLEAF.catInner,
          rMin: 8, rMax: 40, sizeWeights: [6, 3, 1],
          overlap: 0.58, innerProb: 0.72,
          halo: { on: true, colors: GOLDLEAF.halo },
        },
      },
      {
        id: 'stars-1', type: 'starScatter', seed: 7, hidden: false, locked: false,
        area: { cx: 820, cy: 900, spread: 300 },
        count: 80, colors: GOLDLEAF.star, sizeRange: [4, 16], points: [5, 6],
      },
      {
        id: 'burst-1', type: 'starburst', seed: 2, hidden: false, locked: false,
        x: 200, y: 300, R: 80, c1: '#c8302b', c2: '#101018',
      },
      {
        id: 'burst-2', type: 'starburst', seed: 5, hidden: false, locked: false,
        x: 1050, y: 250, R: 70, c1: '#caa24b', c2: '#0a0d22',
      },
      {
        id: 'conc-1', type: 'concentric', seed: 3, hidden: false, locked: false,
        x: 150, y: 1400, r0: 90, colors: [...GOLDLEAF.goldRings, ...GOLDLEAF.darkRings],
      },
      {
        id: 'conc-2', type: 'concentric', seed: 8, hidden: false, locked: false,
        x: 1130, y: 1380, r0: 75, colors: [...GOLDLEAF.darkRings, ...GOLDLEAF.goldRings],
      },
      {
        id: 'bolt-1', type: 'lightning', seed: 9, hidden: false, locked: false,
        path: [[1150, 100], [1100, 220], [1140, 330], [1090, 460], [1130, 580]], width: 4,
      },
      {
        id: 'flower-1', type: 'flower', hidden: false, locked: false,
        x: 300, y: 1450, petalR: 22, petal: '#ff7b9c', center: '#ffe066',
      },
      {
        id: 'flower-2', type: 'flower', hidden: false, locked: false,
        x: 980, y: 1470, petalR: 18, petal: '#c08bff', center: '#ffe066',
      },
      {
        id: 'sparkle-1', type: 'sparkleField', seed: 5, hidden: false, locked: false,
        count: 120, colors: ['#ffffff', '#fff4cf', '#ffd65a'], sizeRange: [3, 9],
      },
    ],
  };
}
