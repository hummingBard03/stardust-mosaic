# 星屑モザイク

クリムト風 × ポップアートの装飾SVGをブラウザで生成・編集・書き出しできるお絵描きアプリ。

円モザイク（バブル）・星・稲妻・花などの装飾要素を組み合わせ、seed ベースの乱数で再現性のある一枚絵を作れる。

## 起動

```bash
# 1. API キーを設定（AI 生成機能を使う場合）
cp .env.example .env
# .env を編集して VITE_ANTHROPIC_API_KEY を設定

# 2. 開発サーバー起動
node node_modules/vite/bin/vite.js
# → http://localhost:5173/
```

## 機能

### ツール（キーボードショートカット）

| キー | ツール | 操作 |
|------|--------|------|
| `V` | 選択 | オブジェクト選択・クリックで選択解除 |
| `B` | ブロブ | クリック＋ドラッグで円モザイク領域を作成 |
| `S` | 星 | クリックで星ばらまきを配置 |
| `C` | 同心円 | クリックで同心円スタンプを配置 |
| `L` | 稲妻 | クリックで折れ線を打ち、ダブルクリックで確定 |
| `U` | バースト | クリックでスターバーストを配置 |
| `F` | 花 | クリックでロゼット花を配置 |
| `D` | ダスト | クリックできらめきダストをキャンバス全体に散布 |

その他:
- `Ctrl+Z` / `Ctrl+Y` — Undo / Redo
- `Delete` / `Backspace` — 選択中オブジェクトを削除

### レイヤーパネル（左）

- ドラッグで重ね順を変更
- 表示/非表示、ロック、複製、削除
- 🎲 ボタンで個別に seed を振り直して再生成

### インスペクタ（右）

- 背景プリセット（金箔・青空・夜空・カスタム）
- 選択中オブジェクトのパラメータをスライダで調整
  - 円モザイク: 半径・密度・ドーナツ率・パレット・Halo
  - 星: 個数・拡散・サイズ・色
  - バースト/同心円/花/ダスト: 各パラメータ

### ツールバー

| ボタン | 機能 |
|--------|------|
| 🗋 | 新規プロジェクト |
| 💾 | JSON 保存 |
| 📂 | JSON 読込 |
| SVG | SVG 書き出し（ベクター・無限解像度） |
| PNG | PNG 書き出し |
| 🎲 振り直し | 全オブジェクトの seed をまとめて変更 |
| ✦ AI 生成 | テキストの説明から Claude API でイラストを自動生成 |

### AI 生成（✦ AI 生成ボタン）

テキストでイラストを説明すると、Claude API が `ProjectDoc` JSON を生成してそのままキャンバスに展開します。

- 日本語・英語どちらでも入力可
- `Ctrl+Enter` で素早く生成
- 生成後は通常通り編集・書き出し可能

## 環境変数

| 変数名 | 説明 |
|--------|------|
| `VITE_ANTHROPIC_API_KEY` | Anthropic API キー（AI 生成機能に必要。[console.anthropic.com](https://console.anthropic.com/) で取得） |

## アーキテクチャ

```
src/
├── core/          # DOM 非依存の純粋関数（seed + パラメータ → Shape[]）
│   ├── types.ts         Shape 型・ドキュメントモデル
│   ├── prng.ts          mulberry32（決定的乱数、Math.random 禁止）
│   ├── spatialHash.ts   近傍探索の高速化（O(n²) を回避）
│   ├── mask.ts          BlobUnion マスク（点の内外判定・被覆率）
│   ├── generators.ts    circlePack / drawDonuts / starScatter / lightning …
│   ├── palettes.ts      GOLDLEAF / DAYLIGHT / NIGHT カラーパレット
│   └── defaultProject.ts デフォルト作例（猫・金箔スタイル）
├── render/        # 同じ Shape[] を 2 系統で描画
│   ├── canvasRenderer.ts  Canvas2D（編集プレビュー）
│   └── svgSerializer.ts   SVG 文字列（書き出し）
└── app/           # React UI
    ├── hooks/
    │   ├── useProject.ts  ドキュメント状態・Undo/Redo・LocalStorage
    │   └── useCanvas.ts   Canvas レンダリングループ
    └── components/
        ├── Toolbar.tsx
        ├── LayerPanel.tsx
        ├── Inspector.tsx
        └── Canvas.tsx     マウス操作・ツール処理
```

**設計原則:**
- `core/` は描画バックエンドに依存しない → テスト可能・移植可能
- 同じ `Shape[]` を Canvas と SVG の両方で描く → プレビューと書き出しが必ず一致
- 全乱数は seed 付き PRNG（mulberry32）→ 同じ JSON + seed = 完全に同じ出力

## データ形式

プロジェクトは JSON で保存・読込できる。各オブジェクトはパラメータと seed だけを持ち、ピクセル情報は持たない（軽量・再現可能・無限解像度）。

```jsonc
{
  "version": 1,
  "canvas": { "w": 1280, "h": 1600 },
  "background": { "preset": "goldleaf", "streaks": true },
  "globalSeed": 42,
  "objects": [
    {
      "id": "cat-body", "type": "mosaicRegion", "seed": 1234,
      "mask": { "kind": "blobUnion", "blobs": [{ "x": 640, "y": 900, "r": 260 }] },
      "fill": { "rMin": 8, "rMax": 40, "overlap": 0.58, "innerProb": 0.72, ... }
    }
  ]
}
```
