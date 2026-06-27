import { ToolType } from '../../core/types';

const TOOLS: { id: ToolType; label: string; key: string; icon: string }[] = [
  { id: 'select',    label: '選択',    key: 'V', icon: '↖' },
  { id: 'blob',      label: 'ブロブ',  key: 'B', icon: '◉' },
  { id: 'star',      label: '星',      key: 'S', icon: '★' },
  { id: 'concentric',label: '同心円',  key: 'C', icon: '◎' },
  { id: 'lightning', label: '稲妻',    key: 'L', icon: '⚡' },
  { id: 'starburst', label: 'バースト',key: 'U', icon: '✸' },
  { id: 'flower',    label: '花',      key: 'F', icon: '❀' },
  { id: 'sparkle',   label: 'ダスト',  key: 'D', icon: '✦' },
];

interface Props {
  tool: ToolType;
  onToolChange: (t: ToolType) => void;
  onUndo: () => void; onRedo: () => void;
  canUndo: boolean; canRedo: boolean;
  onNew: () => void; onSaveJson: () => void; onLoadJson: () => void;
  onExportSvg: () => void; onExportPng: () => void;
  onReshuffle: () => void;
  onAiGenerate: () => void;
}

export function Toolbar({ tool, onToolChange, onUndo, onRedo, canUndo, canRedo, onNew, onSaveJson, onLoadJson, onExportSvg, onExportPng, onReshuffle, onAiGenerate }: Props) {
  return (
    <div className="toolbar">
      <div className="tb-group">
        <button className="tb-btn" onClick={onNew} title="新規">🗋</button>
        <button className="tb-btn" onClick={onSaveJson} title="JSON保存">💾</button>
        <button className="tb-btn" onClick={onLoadJson} title="JSON読込">📂</button>
        <span className="tb-sep"/>
        <button className="tb-btn" onClick={onExportSvg}>SVG</button>
        <button className="tb-btn" onClick={onExportPng}>PNG</button>
        <span className="tb-sep"/>
        <button className="tb-btn" onClick={onUndo} disabled={!canUndo} title="元に戻す">↩</button>
        <button className="tb-btn" onClick={onRedo} disabled={!canRedo} title="やり直し">↪</button>
        <span className="tb-sep"/>
        <button className="tb-btn tb-accent" onClick={onReshuffle}>🎲 振り直し</button>
        <span className="tb-sep"/>
        <button className="tb-btn tb-ai" onClick={onAiGenerate} title="テキストからイラストを生成">✦ AI 生成</button>
      </div>
      <div className="tb-group tb-tools">
        {TOOLS.map(t => (
          <button key={t.id} className={`tb-tool${tool === t.id ? ' active' : ''}`} onClick={() => onToolChange(t.id)} title={`${t.label} [${t.key}]`}>
            <span className="tb-icon">{t.icon}</span>
            <span className="tb-label">{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
