import { useRef, useCallback } from 'react';
import { ProjectDoc, SceneObject, ToolType, BlobCircle } from '../../core/types';
import { GOLDLEAF } from '../../core/palettes';

interface Props {
  doc: ProjectDoc; canvasRef: React.RefObject<HTMLCanvasElement>;
  isGenerating: boolean; tool: ToolType; selectedId: string | null;
  onAddObject: (obj: SceneObject) => void;
  onUpdateObject: (id: string, patch: Partial<SceneObject>) => void;
  onSelect: (id: string | null) => void; scale: number;
}

function uid() { return Math.random().toString(36).slice(2, 10); }

export function Canvas({ doc: _doc, canvasRef, isGenerating, tool, onAddObject, onUpdateObject, onSelect, scale }: Props) {
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const activeBlobId = useRef<string | null>(null);
  const lightPts = useRef<[number, number][]>([]);

  const toCanvas = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
  }, [scale]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    const { x, y } = toCanvas(e);
    dragStart.current = { x, y };

    if (tool === 'blob') {
      const id = `mosaic-${uid()}`;
      activeBlobId.current = id;
      onAddObject({
        id, type: 'mosaicRegion', seed: (Math.random() * 0xffffffff) >>> 0, hidden: false, locked: false,
        mask: { kind: 'blobUnion', blobs: [{ x, y, r: 30 } as BlobCircle] },
        fill: { palette: GOLDLEAF.catFill, innerPalette: GOLDLEAF.catInner, rMin: 8, rMax: 40, sizeWeights: [6, 3, 1], overlap: 0.58, innerProb: 0.72, halo: { on: true, colors: GOLDLEAF.halo } },
      });
      onSelect(id);
    } else if (tool === 'star') {
      const id = `star-${uid()}`;
      onAddObject({ id, type: 'starScatter', seed: (Math.random() * 0xffffffff) >>> 0, hidden: false, locked: false, area: { cx: x, cy: y, spread: 80 }, count: 40, colors: GOLDLEAF.star, sizeRange: [4, 14], points: [5, 6] });
      onSelect(id);
    } else if (tool === 'concentric') {
      const id = `conc-${uid()}`;
      onAddObject({ id, type: 'concentric', seed: (Math.random() * 0xffffffff) >>> 0, hidden: false, locked: false, x, y, r0: 70, colors: [...GOLDLEAF.goldRings, ...GOLDLEAF.darkRings] });
      onSelect(id);
    } else if (tool === 'starburst') {
      const id = `burst-${uid()}`;
      onAddObject({ id, type: 'starburst', seed: (Math.random() * 0xffffffff) >>> 0, hidden: false, locked: false, x, y, R: 70, c1: '#c8302b', c2: '#101018' });
      onSelect(id);
    } else if (tool === 'flower') {
      const id = `flower-${uid()}`;
      onAddObject({ id, type: 'flower', hidden: false, locked: false, x, y, petalR: 22, petal: '#ff7b9c', center: '#ffe066' });
      onSelect(id);
    } else if (tool === 'sparkle') {
      const id = `sparkle-${uid()}`;
      onAddObject({ id, type: 'sparkleField', seed: (Math.random() * 0xffffffff) >>> 0, hidden: false, locked: false, count: 80, colors: ['#ffffff', '#fff4cf', '#ffd65a'], sizeRange: [3, 9] });
      onSelect(id);
    } else if (tool === 'lightning') {
      lightPts.current = [[x, y]];
    }
  }, [tool, toCanvas, onAddObject, onSelect]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!dragStart.current || tool !== 'blob' || !activeBlobId.current) return;
    const { x, y } = toCanvas(e);
    const r = Math.max(20, Math.sqrt((x - dragStart.current.x) ** 2 + (y - dragStart.current.y) ** 2));
    onUpdateObject(activeBlobId.current, { mask: { kind: 'blobUnion', blobs: [{ x: dragStart.current.x, y: dragStart.current.y, r }] } } as Partial<SceneObject>);
  }, [tool, toCanvas, onUpdateObject]);

  const handleMouseUp = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (tool === 'lightning') { const { x, y } = toCanvas(e); lightPts.current.push([x, y]); }
    dragStart.current = null; activeBlobId.current = null;
  }, [tool, toCanvas]);

  const handleDblClick = useCallback((_e: React.MouseEvent<HTMLCanvasElement>) => {
    if (tool === 'lightning' && lightPts.current.length >= 2) {
      const id = `bolt-${uid()}`;
      onAddObject({ id, type: 'lightning', seed: (Math.random() * 0xffffffff) >>> 0, hidden: false, locked: false, path: [...lightPts.current], width: 4 });
      onSelect(id); lightPts.current = [];
    }
  }, [tool, onAddObject, onSelect]);

  return (
    <div className="canvas-wrap">
      {isGenerating && <div className="gen-overlay"><div className="spinner"/><span>生成中...</span></div>}
      <canvas ref={canvasRef} className="main-canvas"
        style={{ transform: `scale(${scale})`, transformOrigin: 'top left', cursor: tool === 'select' ? 'default' : 'crosshair' }}
        onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp}
        onDoubleClick={handleDblClick} onClick={() => tool === 'select' && onSelect(null)}
      />
    </div>
  );
}
