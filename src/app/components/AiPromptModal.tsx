import { useState, useRef, useEffect } from 'react';

interface Props {
  loading: boolean;
  error: string | null;
  onGenerate: (prompt: string) => void;
  onClose: () => void;
}

const EXAMPLES = [
  '夜空の下で眠る白い猫。背景は深い紺色、金色の星屑が舞う',
  '満開の桜の木。ピンクと白の花びら、春の青空',
  '炎をまとった赤いドラゴン。暗い背景に稲妻',
  '深海のクラゲ。青と紫の発光、泡の光',
];

export function AiPromptModal({ loading, error, onGenerate, onClose }: Props) {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { textareaRef.current?.focus(); }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && text.trim() && !loading) {
      onGenerate(text.trim());
    }
  };

  return (
    <div className="ai-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ai-modal" onKeyDown={handleKeyDown}>
        <div className="ai-modal-hd">
          <span className="ai-modal-title">✦ AI でイラストを生成</span>
          <button className="ai-close" onClick={onClose} disabled={loading}>✕</button>
        </div>
        <div className="ai-modal-body">
          <p className="ai-hint">描きたいイラストを日本語や英語で説明してください。</p>
          <textarea
            ref={textareaRef}
            className="ai-textarea"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="例: 夜空の下で眠る猫、金色の星屑が降り注ぐ..."
            rows={4}
            disabled={loading}
          />
          <div className="ai-examples">
            <span className="ai-examples-label">例:</span>
            {EXAMPLES.map(ex => (
              <button key={ex} className="ai-ex-btn" onClick={() => setText(ex)} disabled={loading}>
                {ex}
              </button>
            ))}
          </div>
          {error && <div className="ai-error">{error}</div>}
        </div>
        <div className="ai-modal-ft">
          <span className="ai-shortcut">Ctrl+Enter で生成</span>
          <button className="tb-btn" onClick={onClose} disabled={loading}>キャンセル</button>
          <button
            className="tb-btn tb-accent ai-gen-btn"
            onClick={() => text.trim() && onGenerate(text.trim())}
            disabled={!text.trim() || loading}
          >
            {loading ? <><span className="ai-spin" /> 生成中…</> : '✦ 生成'}
          </button>
        </div>
      </div>
    </div>
  );
}
