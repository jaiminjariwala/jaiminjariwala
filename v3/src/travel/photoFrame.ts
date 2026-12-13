// V2's photo prints use a 240 × 300 frame with a scallop every 20 units.
interface Point {
  x: number;
  y: number;
}

function scallopedOutline(width: number, height: number, period = 16) {
  const nx = Math.max(2, Math.round(width / period));
  const ny = Math.max(2, Math.round(height / period));
  const sx = width / nx,
    sy = height / ny;
  const rx = sx / 2,
    ry = sy / 2;
  const points: Point[] = [];
  const arc = (cx: number, cy: number, from: number, sweep = Math.PI) => {
    const steps = Math.round((12 * sweep) / Math.PI);
    for (let step = 0; step <= steps; step++) {
      const angle = from + (sweep * step) / steps;
      points.push({
        x: cx + Math.cos(angle) * rx,
        y: cy + Math.sin(angle) * ry,
      });
    }
  };
  arc(rx, ry, Math.PI / 2, Math.PI * 1.5);
  for (let i = 1; i < nx - 1; i++) arc((i + 0.5) * sx, ry, Math.PI);
  arc(width - rx, ry, Math.PI, Math.PI * 1.5);
  for (let i = 1; i < ny - 1; i++)
    arc(width - rx, (i + 0.5) * sy, -Math.PI / 2);
  arc(width - rx, height - ry, -Math.PI / 2, Math.PI * 1.5);
  for (let i = nx - 2; i > 0; i--) arc((i + 0.5) * sx, height - ry, 0);
  arc(rx, height - ry, 0, Math.PI * 1.5);
  for (let i = ny - 2; i > 0; i--) arc(rx, (i + 0.5) * sy, Math.PI / 2);
  return points;
}

function polygonPath(points: readonly Point[]) {
  return (
    points
      .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
      .join(" ") + " Z"
  );
}

export const photoFramePath = polygonPath(scallopedOutline(240, 300, 20));
