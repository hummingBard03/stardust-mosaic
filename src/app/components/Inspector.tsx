import {
  SceneObject, MosaicRegionObject, StarScatterObject, ConcentricObject,
  StarburstObject, FlowerObject, SparkleFieldObject,
  BackgroundConfig, BackgroundPreset,
} from '../../core/types';

// ---- tiny reusables ---------------------------------------------------------

function Slider({ label, value, min, max, step = 0.01, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="irow">
      <span className="ilabel">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} className="islider" onChange={e => onChange(+e.target.value)} />
      <span className="ival">{step < 1 ? value.toFixed(2) : value}</span>
    </label>
  );
}

function ColorList({ colors, onChange }: { colors: string[]; onChange: (c: string[]) => void }) {
  return (
    <div className="color-list">
      {colors.map((c, i) => (
        <input key={i} type="color" value={c} className="cswatch" onChange={e => { const n = [...colors]; n[i] = e.target.value; onChange(n); }} />
      ))}
      <button className="smb" onClick={() => onChange([...colors, '#ffffff'])}>+</button>
      {colors.length > 1 && <button className="smb" onClick={() => onChange(colors.slice(0, -1))}>−</button>}
    </div>
  );
}

// ---- per-type inspectors ----------------------------------------------------

function MosaicInsp({ obj, onUpdate, onRegen }: { obj: MosaicRegionObject; onUpdate: (p: Partial<SceneObject>) => void; onRegen: () => void }) {
  const f = obj.fill;
  const upF = (p: object) => onUpdate({ fill: { ...f, ...p } } as Partial<SceneObject>);
  return (
    <div className="igroup">
      <div className="isec">円モザイク</div>
      <Slider label="最小半径" value={f.rMin} min={2} max={30} step={1} onChange={v => upF({ rMin: v })} />
      <Slider label="最大半径" value={f.rMax} min={10} max={100} step={1} onChange={v => upF({ rMax: v })} />
      <Slider label="密度" value={f.overlap} min={0.4} max={1.0} onChange={v => upF({ overlap: v })} />
      <Slider label="ドーナツ率" value={f.innerProb} min={0} max={1} onChange={v => upF({ innerProb: v })} />
      <label className="irow"><span className="ilabel">Halo</span><input type="checkbox" checked={f.halo.on} onChange={e => upF({ halo: { ...f.halo, on: e.target.checked } })} /></label>
      <div className="ilabel">外側パレット</div><ColorList colors={f.palette} onChange={c => upF({ palette: c })} />
      <div className="ilabel">内側パレット</div><ColorList colors={f.innerPalette} onChange={c => upF({ innerPalette: c })} />
      <button className="acbtn" onClick={onRegen}>🎲 再生成</button>
    </div>
  );
}

function StarInsp({ obj, onUpdate, onRegen }: { obj: StarScatterObject; onUpdate: (p: Partial<SceneObject>) => void; onRegen: () => void }) {
  return (
    <div className="igroup">
      <div className="isec">星ばらまき</div>
      <Slider label="個数" value={obj.count} min={10} max={500} step={10} onChange={v => onUpdate({ count: v } as Partial<SceneObject>)} />
      <Slider label="拡散" value={obj.area.spread} min={50} max={600} step={10} onChange={v => onUpdate({ area: { ...obj.area, spread: v } } as Partial<SceneObject>)} />
      <Slider label="最小size" value={obj.sizeRange[0]} min={2} max={20} step={1} onChange={v => onUpdate({ sizeRange: [v, obj.sizeRange[1]] } as Partial<SceneObject>)} />
      <Slider label="最大size" value={obj.sizeRange[1]} min={5} max={60} step={1} onChange={v => onUpdate({ sizeRange: [obj.sizeRange[0], v] } as Partial<SceneObject>)} />
      <div className="ilabel">色</div><ColorList colors={obj.colors} onChange={c => onUpdate({ colors: c } as Partial<SceneObject>)} />
      <button className="acbtn" onClick={onRegen}>🎲 再生成</button>
    </div>
  );
}

function BurstInsp({ obj, onUpdate }: { obj: StarburstObject; onUpdate: (p: Partial<SceneObject>) => void }) {
  return (
    <div className="igroup">
      <div className="isec">スターバースト</div>
      <Slider label="半径" value={obj.R} min={20} max={200} step={5} onChange={v => onUpdate({ R: v } as Partial<SceneObject>)} />
      <label className="irow"><span className="ilabel">色1</span><input type="color" value={obj.c1} onChange={e => onUpdate({ c1: e.target.value } as Partial<SceneObject>)} /></label>
      <label className="irow"><span className="ilabel">色2</span><input type="color" value={obj.c2} onChange={e => onUpdate({ c2: e.target.value } as Partial<SceneObject>)} /></label>
    </div>
  );
}

function ConcInsp({ obj, onUpdate }: { obj: ConcentricObject; onUpdate: (p: Partial<SceneObject>) => void }) {
  return (
    <div className="igroup">
      <div className="isec">同心円</div>
      <Slider label="外径" value={obj.r0} min={20} max={200} step={5} onChange={v => onUpdate({ r0: v } as Partial<SceneObject>)} />
      <div className="ilabel">色</div><ColorList colors={obj.colors} onChange={c => onUpdate({ colors: c } as Partial<SceneObject>)} />
    </div>
  );
}

function FlowerInsp({ obj, onUpdate }: { obj: FlowerObject; onUpdate: (p: Partial<SceneObject>) => void }) {
  return (
    <div className="igroup">
      <div className="isec">花</div>
      <Slider label="花弁半径" value={obj.petalR} min={8} max={60} step={2} onChange={v => onUpdate({ petalR: v } as Partial<SceneObject>)} />
      <label className="irow"><span className="ilabel">花弁色</span><input type="color" value={obj.petal} onChange={e => onUpdate({ petal: e.target.value } as Partial<SceneObject>)} /></label>
      <label className="irow"><span className="ilabel">中心色</span><input type="color" value={obj.center} onChange={e => onUpdate({ center: e.target.value } as Partial<SceneObject>)} /></label>
    </div>
  );
}

function SparkleInsp({ obj, onUpdate, onRegen }: { obj: SparkleFieldObject; onUpdate: (p: Partial<SceneObject>) => void; onRegen: () => void }) {
  return (
    <div className="igroup">
      <div className="isec">きらめきダスト</div>
      <Slider label="個数" value={obj.count} min={20} max={500} step={20} onChange={v => onUpdate({ count: v } as Partial<SceneObject>)} />
      <Slider label="最小size" value={obj.sizeRange[0]} min={1} max={10} step={1} onChange={v => onUpdate({ sizeRange: [v, obj.sizeRange[1]] } as Partial<SceneObject>)} />
      <Slider label="最大size" value={obj.sizeRange[1]} min={3} max={20} step={1} onChange={v => onUpdate({ sizeRange: [obj.sizeRange[0], v] } as Partial<SceneObject>)} />
      <div className="ilabel">色</div><ColorList colors={obj.colors} onChange={c => onUpdate({ colors: c } as Partial<SceneObject>)} />
      <button className="acbtn" onClick={onRegen}>🎲 再生成</button>
    </div>
  );
}

function BgInsp({ bg, onChange }: { bg: BackgroundConfig; onChange: (b: BackgroundConfig) => void }) {
  const presets: BackgroundPreset[] = ['goldleaf', 'sky', 'night', 'custom'];
  const labels: Record<BackgroundPreset, string> = { goldleaf: '金箔', sky: '青空', night: '夜空', custom: 'カスタム' };
  return (
    <div className="igroup">
      <div className="isec">背景</div>
      <label className="irow">
        <span className="ilabel">プリセット</span>
        <select value={bg.preset} onChange={e => onChange({ ...bg, preset: e.target.value as BackgroundPreset })}>
          {presets.map(p => <option key={p} value={p}>{labels[p]}</option>)}
        </select>
      </label>
      <label className="irow">
        <span className="ilabel">ストリーク</span>
        <input type="checkbox" checked={bg.streaks ?? true} onChange={e => onChange({ ...bg, streaks: e.target.checked })} />
      </label>
      {bg.preset === 'custom' && (
        <><div className="ilabel">グラデ</div><ColorList colors={bg.gradient ?? ['#aee0fa', '#3f9fe0']} onChange={c => onChange({ ...bg, gradient: c })} /></>
      )}
    </div>
  );
}

// ---- main inspector ---------------------------------------------------------

interface Props {
  selected: SceneObject | null;
  background: BackgroundConfig; globalSeed: number;
  onUpdate: (id: string, patch: Partial<SceneObject>) => void;
  onRegenerate: (id: string) => void;
  onBackgroundChange: (bg: BackgroundConfig) => void;
  onGlobalSeedChange: (seed: number) => void;
}

export function Inspector({ selected, background, globalSeed, onUpdate, onRegenerate, onBackgroundChange, onGlobalSeedChange }: Props) {
  const up = (p: Partial<SceneObject>) => selected && onUpdate(selected.id, p);
  const regen = () => selected && onRegenerate(selected.id);

  return (
    <div className="panel inspector">
      <div className="panel-hd">インスペクタ</div>
      <BgInsp bg={background} onChange={onBackgroundChange} />
      <div className="igroup">
        <div className="isec">グローバル</div>
        <label className="irow">
          <span className="ilabel">Seed</span>
          <input type="number" value={globalSeed} className="iinput" onChange={e => onGlobalSeedChange(+e.target.value)} />
        </label>
      </div>
      {!selected && <div className="iempty">オブジェクトを選択</div>}
      {selected?.type === 'mosaicRegion'  && <MosaicInsp  obj={selected as MosaicRegionObject}  onUpdate={up} onRegen={regen} />}
      {selected?.type === 'starScatter'   && <StarInsp    obj={selected as StarScatterObject}    onUpdate={up} onRegen={regen} />}
      {selected?.type === 'starburst'     && <BurstInsp   obj={selected as StarburstObject}      onUpdate={up} />}
      {selected?.type === 'concentric'    && <ConcInsp    obj={selected as ConcentricObject}     onUpdate={up} />}
      {selected?.type === 'flower'        && <FlowerInsp  obj={selected as FlowerObject}         onUpdate={up} />}
      {selected?.type === 'sparkleField'  && <SparkleInsp obj={selected as SparkleFieldObject}   onUpdate={up} onRegen={regen} />}
    </div>
  );
}
