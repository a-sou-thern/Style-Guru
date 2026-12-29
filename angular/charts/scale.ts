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

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
const overlap = (a: Box, b: Box): boolean =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

export interface Line {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}
/** Whether a line passes through a box: clip the line to the box and see if any is left. */
function crosses({ x1, y1, x2, y2 }: Line, box: Box): boolean {
  let from = 0;
  let to = 1;
  for (const [start, step, low, high] of [
    [x1, x2 - x1, box.left, box.right],
    [y1, y2 - y1, box.top, box.bottom],
  ]) {
    if (step === 0) {
      if (start < low || start > high) return false;
      continue;
    }
    const a = (low - start) / step;
    const b = (high - start) / step;
    from = Math.max(from, Math.min(a, b));
    to = Math.min(to, Math.max(a, b));
  }
  return from <= to;
}

export interface PlacedLabel {
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
}

/**
 * Finds a clear spot beside each dot for its name: right, left, above, then below. A name with no
 * clear spot gets null and is left out, because the tooltip and the table still have it. The first
 * dots are placed first, so put the important ones at the front. A name crosses a line only when every
 * other spot is taken.
 */
export function placeLabels(
  dots: readonly { x: number; y: number; r: number; text: string }[],
  bounds: Box,
  blocked: readonly Box[] = [],
  lines: readonly Line[] = [],
): (PlacedLabel | null)[] {
  const around = (x: number, y: number, r: number): Box => ({
    left: x - r,
    right: x + r,
    top: y - r,
    bottom: y + r,
  });
  const taken = [...blocked, ...dots.map((d) => around(d.x, d.y, d.r))];
  return dots.map(({ x, y, r, text }) => {
    const w = labelWidth(text);
    const gap = r + 6;
    const spots: (PlacedLabel & { left: number })[] = [
      { x: x + gap, y, anchor: 'start', left: x + gap },
      { x: x - gap, y, anchor: 'end', left: x - gap - w },
      { x, y: y - gap - 5, anchor: 'middle', left: x - w / 2 },
      { x, y: y + gap + 5, anchor: 'middle', left: x - w / 2 },
    ];
    let second: { box: Box; spot: PlacedLabel } | null = null;
    for (const { left, ...spot } of spots) {
      const box = { left, right: left + w, top: spot.y - 7, bottom: spot.y + 7 };
      const inside =
        box.left >= bounds.left &&
        box.right <= bounds.right &&
        box.top >= bounds.top &&
        box.bottom <= bounds.bottom;
      if (inside && !taken.some((t) => overlap(t, box))) {
        if (!lines.some((l) => crosses(l, box))) {
          taken.push(box);
          return spot;
        }
        second ??= { box, spot };
      }
    }
    if (second) taken.push(second.box);
    return second?.spot ?? null;
  });
}

/** The dot nearest a point. */
export function nearest(dots: readonly { x: number; y: number }[], x: number, y: number): number {
  let best = 0;
  dots.forEach((d, i) => {
    if (Math.hypot(d.x - x, d.y - y) < Math.hypot(dots[best].x - x, dots[best].y - y)) best = i;
  });
  return best;
}
