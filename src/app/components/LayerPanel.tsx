import { useState } from 'react';
import { SceneObject } from '../../core/types';

const ICONS: Record<string, string> = { mosaicRegion: '◉', starScatter: '★', concentric: '◎', lightning: '⚡', starburst: '✸', flower: '❀', sparkleField: '✦' };
const LABELS: Record<string, string> = { mosaicRegion: 'モザイク', starScatter: '星', concentric: '同心円', lightning: '稲妻', starburst: 'バースト', flower: '花', sparkleField: 'ダスト' };

interface Props {
  objects: SceneObject[]; selectedId: string | null;
  onSelect: (id: string) => void;
  onToggleHidden: (id: string) => void; onToggleLocked: (id: string) => void;
  onDelete: (id: string) => void; onDuplicate: (id: string) => void;
  onReorder: (from: number, to: number) => void; onRegenerate: (id: string) => void;
}

export function LayerPanel({ objects, selectedId, onSelect, onToggleHidden, onToggleLocked, onDelete, onDuplicate, onReorder, onRegenerate }: Props) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const rev = [...objects].reverse();

  return (
    <div className="panel layer-panel">
      <div className="panel-hd">レイヤー</div>
      <div className="layer-list">
        {rev.map((obj, ri) => {
          const idx = objects.length - 1 - ri;
          return (
            <div key={obj.id}
              className={`layer-item${selectedId === obj.id ? ' sel' : ''}`}
              onClick={() => onSelect(obj.id)}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={e => e.preventDefault()}
              onDrop={() => { if (dragIdx !== null && dragIdx !== idx) onReorder(dragIdx, idx); setDragIdx(null); }}
            >
              <span className="layer-icon">{ICONS[obj.type] ?? '?'}</span>
              <span className="layer-name">{LABELS[obj.type] ?? obj.type}</span>
              <div className="layer-acts">
                <button className="la-btn" onClick={e => { e.stopPropagation(); onToggleHidden(obj.id); }} title={obj.hidden ? '表示' : '非表示'}>{obj.hidden ? '🚫' : '👁'}</button>
                <button className="la-btn" onClick={e => { e.stopPropagation(); onToggleLocked(obj.id); }} title={obj.locked ? '解除' : 'ロック'}>{obj.locked ? '🔒' : '🔓'}</button>
                <button className="la-btn" onClick={e => { e.stopPropagation(); onRegenerate(obj.id); }} title="再生成">🎲</button>
                <button className="la-btn" onClick={e => { e.stopPropagation(); onDuplicate(obj.id); }} title="複製">⧉</button>
                <button className="la-btn danger" onClick={e => { e.stopPropagation(); onDelete(obj.id); }} title="削除">✕</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
