import { useState, useCallback, useEffect, useRef } from 'react';
import { Toolbar } from './app/components/Toolbar';
import { LayerPanel } from './app/components/LayerPanel';
import { Inspector } from './app/components/Inspector';
import { Canvas } from './app/components/Canvas';
import { AiPromptModal } from './app/components/AiPromptModal';
import { useProject } from './app/hooks/useProject';
import { useCanvas } from './app/hooks/useCanvas';
import { useClaudeGenerate } from './app/hooks/useClaudeGenerate';
import { ToolType, SceneObject, BackgroundConfig } from './core/types';
import { serializeToSvg } from './render/svgSerializer';
import { background, backgroundGradDef, generateObject } from './core/generators';
import { mulberry32 } from './core/prng';
import './App.css';

export default function App() {
  const { doc, setDoc, undo, redo, canUndo, canRedo, addObject, updateObject, removeObject, reorderObjects, regenerateObject, reshuffleAll, newProject, loadProject } = useProject();
  const { canvasRef, isGenerating } = useCanvas(doc);
  const { generate, loading: aiLoading, error: aiError } = useClaudeGenerate();
  const [tool, setTool] = useState<ToolType>('select');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [scale, setScale] = useState(0.4);
  const [showAiModal, setShowAiModal] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const selected = doc.objects.find(o => o.id === selectedId) ?? null;

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as Element)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT') return;
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') { e.preventDefault(); undo(); }
        if (e.key === 'y') { e.preventDefault(); redo(); }
        return;
      }
      const km: Record<string, ToolType> = { v: 'select', b: 'blob', s: 'star', c: 'concentric', l: 'lightning', u: 'starburst', f: 'flower', d: 'sparkle' };
      if (km[e.key.toLowerCase()]) setTool(km[e.key.toLowerCase()]);
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) { removeObject(selectedId); setSelectedId(null); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [undo, redo, selectedId, removeObject]);

  const onDuplicate = useCallback((id: string) => {
    const obj = doc.objects.find(o => o.id === id);
    if (!obj) return;
    const nid = `${obj.type}-${Math.random().toString(36).slice(2, 8)}`;
    addObject({ ...obj, id: nid, ...('seed' in obj ? { seed: (Math.random() * 0xffffffff) >>> 0 } : {}) } as SceneObject);
  }, [doc, addObject]);

  const onToggleHidden = useCallback((id: string) => {
    const obj = doc.objects.find(o => o.id === id);
    if (obj) updateObject(id, { hidden: !obj.hidden } as Partial<SceneObject>);
  }, [doc, updateObject]);

  const onToggleLocked = useCallback((id: string) => {
    const obj = doc.objects.find(o => o.id === id);
    if (obj) updateObject(id, { locked: !obj.locked } as Partial<SceneObject>);
  }, [doc, updateObject]);

  const onAiGenerate = useCallback(async (prompt: string) => {
    const result = await generate(prompt);
    if (result) {
      loadProject(JSON.stringify(result));
      setShowAiModal(false);
    }
  }, [generate, loadProject]);

  const onBgChange = useCallback((bg: BackgroundConfig) => setDoc(d => ({ ...d, background: bg })), [setDoc]);
  const onSeedChange = useCallback((seed: number) => setDoc(d => ({ ...d, globalSeed: seed })), [setDoc]);

  const onSaveJson = useCallback(() => {
    const b = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: 'stardust-mosaic.json' });
    a.click(); URL.revokeObjectURL(a.href);
  }, [doc]);

  const onExportSvg = useCallback(() => {
    const { w, h } = doc.canvas;
    const rng = mulberry32(doc.globalSeed);
    const bgShapes = background(doc.background, w, h, rng);
    const grad = backgroundGradDef(doc.background);
    const all = [...bgShapes, ...doc.objects.filter(o => !o.hidden).flatMap(o => generateObject(o, w, h))];
    const svg = serializeToSvg(all, w, h, grad ? [grad] : []);
    const b = new Blob([svg], { type: 'image/svg+xml' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: 'stardust-mosaic.svg' });
    a.click(); URL.revokeObjectURL(a.href);
  }, [doc]);

  const onExportPng = useCallback(() => {
    canvasRef.current?.toBlob(blob => {
      if (!blob) return;
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'stardust-mosaic.png' });
      a.click(); URL.revokeObjectURL(a.href);
    }, 'image/png');
  }, [canvasRef]);

  return (
    <div className="app">
      <Toolbar tool={tool} onToolChange={setTool} onUndo={undo} onRedo={redo} canUndo={canUndo} canRedo={canRedo}
        onNew={newProject} onSaveJson={onSaveJson} onLoadJson={() => fileRef.current?.click()}
        onExportSvg={onExportSvg} onExportPng={onExportPng} onReshuffle={reshuffleAll}
        onAiGenerate={() => setShowAiModal(true)} />
      <div className="workspace">
        <LayerPanel objects={doc.objects} selectedId={selectedId} onSelect={setSelectedId}
          onToggleHidden={onToggleHidden} onToggleLocked={onToggleLocked}
          onDelete={id => { removeObject(id); if (selectedId === id) setSelectedId(null); }}
          onDuplicate={onDuplicate} onReorder={reorderObjects} onRegenerate={regenerateObject} />
        <Canvas doc={doc} canvasRef={canvasRef} isGenerating={isGenerating} tool={tool} selectedId={selectedId}
          onAddObject={addObject} onUpdateObject={updateObject} onSelect={setSelectedId} scale={scale} />
        <Inspector selected={selected} background={doc.background} globalSeed={doc.globalSeed}
          onUpdate={updateObject} onRegenerate={regenerateObject}
          onBackgroundChange={onBgChange} onGlobalSeedChange={onSeedChange} />
      </div>
      <div className="statusbar">
        <span>{tool}</span>
        <span>{doc.canvas.w}×{doc.canvas.h}</span>
        <span>{doc.objects.length} obj</span>
        <div className="zoom">
          <button className="smb" onClick={() => setScale(s => Math.max(0.1, +(s - 0.1).toFixed(1)))}>−</button>
          <span>{Math.round(scale * 100)}%</span>
          <button className="smb" onClick={() => setScale(s => Math.min(2, +(s + 0.1).toFixed(1)))}>+</button>
          <button className="smb" onClick={() => setScale(0.4)}>fit</button>
        </div>
      </div>
      {showAiModal && (
        <AiPromptModal
          loading={aiLoading}
          error={aiError}
          onGenerate={onAiGenerate}
          onClose={() => !aiLoading && setShowAiModal(false)}
        />
      )}
      <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }}
        onChange={e => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = ev => loadProject(ev.target?.result as string); r.readAsText(f); e.target.value = ''; }} />
    </div>
  );
}
