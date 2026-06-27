import { useEffect, useRef, useCallback, useState } from 'react';
import { ProjectDoc, Shape } from '../../core/types';
import { CanvasRenderer } from '../../render/canvasRenderer';
import { background, backgroundGradDef, generateObject } from '../../core/generators';
import { mulberry32 } from '../../core/prng';

export function useCanvas(doc: ProjectDoc) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<CanvasRenderer | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const render = useCallback((d: ProjectDoc) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!rendererRef.current) rendererRef.current = new CanvasRenderer(canvas);
    const renderer = rendererRef.current;
    const { w, h } = d.canvas;
    canvas.width = w; canvas.height = h;

    const rng = mulberry32(d.globalSeed);
    const bgShapes: Shape[] = background(d.background, w, h, rng);
    const gradDef = backgroundGradDef(d.background);

    renderer.clear(w, h);
    if (gradDef) renderer.setGradients([gradDef], h);
    renderer.drawShapes(bgShapes);

    for (const obj of d.objects) {
      if (obj.hidden) continue;
      renderer.drawShapes(generateObject(obj, w, h));
    }
  }, []);

  useEffect(() => {
    setIsGenerating(true);
    const id = setTimeout(() => { render(doc); setIsGenerating(false); }, 0);
    return () => clearTimeout(id);
  }, [doc, render]);

  return { canvasRef, isGenerating };
}
