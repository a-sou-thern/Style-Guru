/**
 * Finds a place for each node so that linked ones sit together and the rest keep apart. The same
 * nodes and links always give the same picture. Positions run from 0 to 1 both ways.
 */
export function layoutNodes(
  count: number,
  links: readonly (readonly [number, number])[],
): { x: number; y: number }[] {
  if (count === 0) return [];
  if (count === 1) return [{ x: 0.5, y: 0.5 }];
  // Start on a spiral: evenly spread, and never two in one spot.
  const nodes = Array.from({ length: count }, (_, i) => {
    const angle = i * 2.399963;
    const far = Math.sqrt((i + 0.5) / count);
    return { x: far * Math.cos(angle), y: far * Math.sin(angle), dx: 0, dy: 0 };
  });
  const ideal = 1.6 / Math.sqrt(count);
  const rounds = 300;
  for (let round = 0; round < rounds; round++) {
    for (const n of nodes) {
      // A light pull to the middle keeps separate groups in the picture.
      n.dx = -n.x * ideal * 0.6;
      n.dy = -n.y * ideal * 0.6;
    }
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const x = a.x - b.x;
        const y = a.y - b.y;
        const push = (ideal * ideal) / Math.max(1e-4, x * x + y * y);
        a.dx += x * push;
        a.dy += y * push;
        b.dx -= x * push;
        b.dy -= y * push;
      }
    }
    for (const [i, j] of links) {
      const a = nodes[i];
      const b = nodes[j];
      const x = a.x - b.x;
      const y = a.y - b.y;
      const pull = Math.hypot(x, y) / ideal;
      a.dx -= x * pull;
      a.dy -= y * pull;
      b.dx += x * pull;
      b.dy += y * pull;
    }
    // Large steps at first, then smaller ones as it settles.
    const most = 0.15 * (1 - round / rounds) + 0.001;
    for (const n of nodes) {
      const step = Math.hypot(n.dx, n.dy);
      const scale = step > most ? most / step : 1;
      n.x += n.dx * scale;
      n.y += n.dy * scale;
    }
  }
  const fit = (values: number[]) => {
    const min = Math.min(...values);
    const size = Math.max(...values) - min;
    return (v: number) => (size < 1e-6 ? 0.5 : (v - min) / size);
  };
  const x = fit(nodes.map((n) => n.x));
  const y = fit(nodes.map((n) => n.y));
  return nodes.map((n) => ({ x: x(n.x), y: y(n.y) }));
}
