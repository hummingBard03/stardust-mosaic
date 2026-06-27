import { useState, useCallback } from 'react';
import Anthropic from '@anthropic-ai/sdk';
import { ProjectDoc } from '../../core/types';

const SYSTEM_PROMPT = `You are a creative SVG illustration designer for "Stardust Mosaic", a decorative art generator.
Given a text description, output a single JSON object (ProjectDoc) that creates a beautiful illustration.
Return ONLY the raw JSON — no markdown fences, no explanation.

Canvas: 1280×1600 px. Coordinate origin is top-left.

=== ProjectDoc schema ===
{
  "version": 1,
  "canvas": { "w": 1280, "h": 1600 },
  "background": { "preset": "goldleaf"|"sky"|"night"|"custom", "streaks": true|false, "gradient"?: ["#hex",...] },
  "globalSeed": <integer 0–9999>,
  "objects": [ ...SceneObject ]
}

=== SceneObject types ===

1. mosaicRegion — area filled with packed circles (main subjects: bodies, shapes, regions)
{
  "id": "unique-string", "type": "mosaicRegion", "seed": <int>, "hidden": false, "locked": false,
  "mask": { "kind": "blobUnion", "blobs": [ { "x": <int>, "y": <int>, "r": <int> }, ... ] },
  "fill": {
    "palette": ["#hex",...],        // outer circle colors (3-7 colors)
    "innerPalette": ["#hex",...],   // inner accent colors (3-6 colors)
    "rMin": 8, "rMax": 40,
    "sizeWeights": [6, 3, 1],
    "overlap": 0.5,                 // 0.3–0.7
    "innerProb": 0.7,               // 0–1
    "halo": { "on": true, "colors": ["#hex",...] }
  }
}

2. starScatter — scattered multi-point star shapes
{
  "id": "unique-string", "type": "starScatter", "seed": <int>, "hidden": false, "locked": false,
  "area": { "cx": <int>, "cy": <int>, "spread": <int> },
  "count": <int 20–150>,
  "colors": ["#hex",...],
  "sizeRange": [<min>, <max>],
  "points": [4|5|6|8]
}

3. concentric — concentric ring stamp
{
  "id": "unique-string", "type": "concentric", "seed": <int>, "hidden": false, "locked": false,
  "x": <int>, "y": <int>, "r0": <int 50–150>,
  "colors": ["#hex",...]
}

4. lightning — zigzag line / bolt
{
  "id": "unique-string", "type": "lightning", "seed": <int>, "hidden": false, "locked": false,
  "path": [[x,y],[x,y],...],  // 4–8 waypoints
  "width": <int 2–8>
}

5. starburst — radial sunburst
{
  "id": "unique-string", "type": "starburst", "seed": <int>, "hidden": false, "locked": false,
  "x": <int>, "y": <int>, "R": <int 50–150>,
  "c1": "#hex", "c2": "#hex"
}

6. flower — rosette petal cluster
{
  "id": "unique-string", "type": "flower", "hidden": false, "locked": false,
  "x": <int>, "y": <int>, "petalR": <int 12–35>,
  "petal": "#hex", "center": "#hex"
}

7. sparkleField — glittering dots over the whole canvas
{
  "id": "unique-string", "type": "sparkleField", "seed": <int>, "hidden": false, "locked": false,
  "count": <int 50–200>,
  "colors": ["#hex",...],
  "sizeRange": [<min>, <max>]
}

=== Composition guidelines ===
- Use 6–14 objects for a rich scene.
- Build main subjects from mosaicRegion (2–4 overlapping blobs per subject, cover major portion of canvas).
- Scatter decorative elements (starScatter, concentric, starburst, flower) around the canvas.
- Always end with a sparkleField for ambient glitter.
- Background: "goldleaf" for dark/golden, "sky" for daytime, "night" for cosmic, "custom" for any other (provide gradient).
- Make colors match the mood. Use warm golds (#caa24b, #e9dcae, #ffd65a) for goldleaf scenes; blues/whites for sky; dark purples/cyans for night.
- All integer coordinates must be in range (x: 0–1280, y: 0–1600).`;

export function useClaudeGenerate() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async (prompt: string): Promise<ProjectDoc | null> => {
    const apiKey = (import.meta as unknown as { env: Record<string, string> }).env.VITE_ANTHROPIC_API_KEY;
    if (!apiKey) {
      setError('VITE_ANTHROPIC_API_KEY が設定されていません。.env ファイルを確認してください。');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
      const msg = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: prompt }],
      });

      const text = msg.content.find(c => c.type === 'text')?.text ?? '';
      // extract the outermost {...} in case there's stray text
      const start = text.indexOf('{');
      const end = text.lastIndexOf('}');
      if (start === -1 || end === -1) throw new Error('応答に JSON が含まれていませんでした');

      const doc = JSON.parse(text.slice(start, end + 1)) as ProjectDoc;
      if (!doc.version || !doc.canvas || !Array.isArray(doc.objects)) {
        throw new Error('生成された JSON が ProjectDoc の形式ではありません');
      }
      return doc;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { generate, loading, error };
}
