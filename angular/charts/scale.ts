/** Round axis steps (1, 2, 2.5 or 5 times a power of ten) that cover the data. */
export function niceTicks(min: number, max: number, count: number): number[] {
  if (min === max) {
    if (min === 0) max = 1;
    else if (min > 0) min = 0;
    else max = 0;
  }
  const rough = (max - min) / Math.max(1, count);
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough * 0.999)!;
  const first = Math.floor(min / step + 1e-9);
  const last = Math.ceil(max / step - 1e-9);
  // toPrecision removes floating point dust such as 0.30000000000000004.
  return Array.from({ length: last - first + 1 }, (_, i) => +((first + i) * step).toPrecision(12));
}

/** Maps a value between a and b to a position between from and to. */
export function position(value: number, a: number, b: number, from: number, to: number): number {
  return b === a ? from : from + ((value - a) / (b - a)) * (to - from);
}

/** An SVG path through the points. It breaks wherever a point is missing. */
export function linePath(points: readonly ({ x: number; y: number } | null)[]): string {
  let path = '';
  let drawing = false;
  for (const p of points) {
    if (p) path += `${drawing ? 'L' : 'M'}${round(p.x)} ${round(p.y)}`;
    drawing = !!p;
  }
  return path;
}

export const round = (n: number): number => Math.round(n * 100) / 100;

/**
 * About how wide a caption-size label is, in pixels. It assumes the widest theme font (Concrete's
 * monospace), so labels never touch in any theme.
 */
export const labelWidth = (text: string): number => text.length * 7.6;
