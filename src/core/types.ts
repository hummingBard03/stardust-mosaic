// ---- Shape primitives -------------------------------------------------------

export interface CircleShape {
  type: 'circle';
  cx: number; cy: number; r: number;
  fill: string;
  stroke?: string; strokeWidth?: number;
  opacity?: number;
}

export interface StarShape {
  type: 'star';
  d: string;
  fill: string;
  stroke?: string; strokeWidth?: number;
  opacity?: number;
}

export interface PathShape {
  type: 'path';
  d: string;
  fill: string;
  stroke?: string; strokeWidth?: number;
  strokeLinecap?: string; strokeLinejoin?: string;
  opacity?: number;
}

export interface LineShape {
  type: 'line';
  x1: number; y1: number; x2: number; y2: number;
  stroke: string; strokeWidth: number;
  opacity?: number;
}

export interface RectShape {
  type: 'rect';
  x: number; y: number; width: number; height: number;
  fill: string;
  fillId?: string;
  stroke?: string;
  opacity?: number;
}

export interface GroupShape {
  type: 'group';
  shapes: Shape[];
  opacity?: number;
}

export type Shape = CircleShape | StarShape | PathShape | LineShape | RectShape | GroupShape;

// ---- Document model ---------------------------------------------------------

export interface BlobCircle { x: number; y: number; r: number }

export interface FillParams {
  palette: string[];
  innerPalette: string[];
  rMin: number; rMax: number;
  sizeWeights: number[];
  overlap: number;
  innerProb: number;
  halo: { on: boolean; colors: string[] };
}

export type BackgroundPreset = 'goldleaf' | 'sky' | 'night' | 'custom';

export interface BackgroundConfig {
  preset: BackgroundPreset;
  gradient?: string[];
  streaks?: boolean;
}

export interface MosaicRegionObject {
  id: string; type: 'mosaicRegion';
  seed: number; hidden: boolean; locked: boolean;
  mask: { kind: 'blobUnion'; blobs: BlobCircle[] };
  fill: FillParams;
}

export interface StarScatterObject {
  id: string; type: 'starScatter';
  seed: number; hidden: boolean; locked: boolean;
  area: { cx: number; cy: number; spread: number };
  count: number;
  colors: string[];
  sizeRange: [number, number];
  points: number[];
}

export interface ConcentricObject {
  id: string; type: 'concentric';
  seed: number; hidden: boolean; locked: boolean;
  x: number; y: number; r0: number;
  colors: string[];
}

export interface LightningObject {
  id: string; type: 'lightning';
  seed: number; hidden: boolean; locked: boolean;
  path: [number, number][];
  width: number;
}

export interface StarburstObject {
  id: string; type: 'starburst';
  seed: number; hidden: boolean; locked: boolean;
  x: number; y: number; R: number;
  c1: string; c2: string;
}

export interface FlowerObject {
  id: string; type: 'flower';
  hidden: boolean; locked: boolean;
  x: number; y: number; petalR: number;
  petal: string; center: string;
}

export interface SparkleFieldObject {
  id: string; type: 'sparkleField';
  seed: number; hidden: boolean; locked: boolean;
  count: number;
  colors: string[];
  sizeRange: [number, number];
}

export type SceneObject =
  | MosaicRegionObject | StarScatterObject | ConcentricObject
  | LightningObject | StarburstObject | FlowerObject | SparkleFieldObject;

export interface ProjectDoc {
  version: number;
  canvas: { w: number; h: number };
  background: BackgroundConfig;
  globalSeed: number;
  objects: SceneObject[];
}

export type ToolType = 'select' | 'blob' | 'star' | 'concentric' | 'lightning' | 'starburst' | 'flower' | 'sparkle';
