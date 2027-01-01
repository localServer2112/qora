export type Rect = { x: number; y: number; w: number; h: number };

/** Squarified treemap: rectangles (in percent) for values sorted large to small. */
export function treemap(values: number[], width: number, height: number): Rect[] {
  const total = values.reduce((a, b) => a + b, 0);
  const areas = values.map((v) => (v / total) * width * height);
  const out: Rect[] = [];
  let x = 0, y = 0, w = width, h = height, i = 0;

  const worst = (row: number[], side: number) => {
    const thickness = row.reduce((a, b) => a + b, 0) / side;
    return Math.max(...row.map((a) => Math.max(a / thickness / thickness, (thickness * thickness) / a)));
  };

  while (i < areas.length) {
    const side = Math.min(w, h);
    const row = [areas[i++]];
    while (i < areas.length && worst([...row, areas[i]], side) <= worst(row, side)) row.push(areas[i++]);
    const thickness = row.reduce((a, b) => a + b, 0) / side;
    const column = w >= h;
    let offset = 0;
    for (const area of row) {
      const length = area / thickness;
      const rect = column ? { x, y: y + offset, w: thickness, h: length } : { x: x + offset, y, w: length, h: thickness };
      out.push({ x: (rect.x / width) * 100, y: (rect.y / height) * 100, w: (rect.w / width) * 100, h: (rect.h / height) * 100 });
      offset += length;
    }
    if (column) { x += thickness; w -= thickness; } else { y += thickness; h -= thickness; }
  }
  return out;
}
