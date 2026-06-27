import { useState, useCallback } from 'react';
import { ProjectDoc, SceneObject } from '../../core/types';
import { createDefaultProject } from '../../core/defaultProject';
import { childSeed } from '../../core/prng';

const LS_KEY = 'stardust-mosaic-v1';

function load(): ProjectDoc | null {
  try { const r = localStorage.getItem(LS_KEY); return r ? JSON.parse(r) : null; } catch { return null; }
}
function save(doc: ProjectDoc) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(doc)); } catch { /* ignore */ }
}

export function useProject() {
  const [doc, setDocRaw] = useState<ProjectDoc>(() => load() ?? createDefaultProject());
  const [past, setPast]   = useState<ProjectDoc[]>([]);
  const [future, setFuture] = useState<ProjectDoc[]>([]);

  const commit = useCallback((next: ProjectDoc, prev: ProjectDoc) => {
    setPast(h => [...h.slice(-50), prev]);
    setFuture([]);
    save(next);
    setDocRaw(next);
  }, []);

  const setDoc = useCallback((fn: (d: ProjectDoc) => ProjectDoc) => {
    setDocRaw(prev => { const next = fn(prev); commit(next, prev); return next; });
  }, [commit]);

  const undo = useCallback(() => {
    setPast(h => {
      if (!h.length) return h;
      const prev = h[h.length - 1];
      setFuture(f => [doc, ...f.slice(0, 49)]);
      setDocRaw(prev); save(prev);
      return h.slice(0, -1);
    });
  }, [doc]);

  const redo = useCallback(() => {
    setFuture(f => {
      if (!f.length) return f;
      const next = f[0];
      setPast(h => [...h, doc]);
      setDocRaw(next); save(next);
      return f.slice(1);
    });
  }, [doc]);

  const addObject = useCallback((obj: SceneObject) => {
    setDoc(d => ({ ...d, objects: [...d.objects, obj] }));
  }, [setDoc]);

  const updateObject = useCallback((id: string, patch: Partial<SceneObject>) => {
    setDoc(d => ({ ...d, objects: d.objects.map(o => o.id === id ? { ...o, ...patch } as SceneObject : o) }));
  }, [setDoc]);

  const removeObject = useCallback((id: string) => {
    setDoc(d => ({ ...d, objects: d.objects.filter(o => o.id !== id) }));
  }, [setDoc]);

  const reorderObjects = useCallback((from: number, to: number) => {
    setDoc(d => {
      const objs = [...d.objects];
      const [r] = objs.splice(from, 1); objs.splice(to, 0, r);
      return { ...d, objects: objs };
    });
  }, [setDoc]);

  const regenerateObject = useCallback((id: string) => {
    setDoc(d => ({
      ...d, objects: d.objects.map(o => o.id !== id ? o : ({ ...o, seed: (Math.random() * 0xffffffff) >>> 0 } as SceneObject)),
    }));
  }, [setDoc]);

  const reshuffleAll = useCallback(() => {
    const g = (Math.random() * 0xffffffff) >>> 0;
    setDoc(d => ({ ...d, globalSeed: g, objects: d.objects.map(o => ({ ...o, seed: childSeed(g, o.id) } as SceneObject)) }));
  }, [setDoc]);

  const newProject = useCallback(() => {
    const fresh = createDefaultProject();
    setDocRaw(fresh); setPast([]); setFuture([]); save(fresh);
  }, []);

  const loadProject = useCallback((json: string) => {
    try {
      const d = JSON.parse(json) as ProjectDoc;
      setDocRaw(d); setPast([]); setFuture([]); save(d);
    } catch { alert('JSON の読込に失敗しました'); }
  }, []);

  return {
    doc, setDoc,
    undo, redo, canUndo: past.length > 0, canRedo: future.length > 0,
    addObject, updateObject, removeObject, reorderObjects,
    regenerateObject, reshuffleAll, newProject, loadProject,
  };
}
