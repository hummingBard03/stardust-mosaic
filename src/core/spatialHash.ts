interface Pt { x: number; y: number; r: number }

export class SpatialHash<T extends Pt> {
  private cells = new Map<string, T[]>();

  constructor(private cellSize: number) {}

  private key(gx: number, gy: number) { return `${gx},${gy}`; }
  private cell(x: number, y: number) {
    return [Math.floor(x / this.cellSize), Math.floor(y / this.cellSize)] as const;
  }

  insert(item: T) {
    const [gx, gy] = this.cell(item.x, item.y);
    const k = this.key(gx, gy);
    if (!this.cells.has(k)) this.cells.set(k, []);
    this.cells.get(k)!.push(item);
  }

  near(p: { x: number; y: number }, radius: number): T[] {
    const out: T[] = [];
    const [gx, gy] = this.cell(p.x, p.y);
    const span = Math.ceil(radius / this.cellSize) + 1;
    for (let dx = -span; dx <= span; dx++)
      for (let dy = -span; dy <= span; dy++) {
        const b = this.cells.get(this.key(gx + dx, gy + dy));
        if (b) out.push(...b);
      }
    return out;
  }
}
