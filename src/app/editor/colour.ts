/** Colour sums for the theme editor. Lightness and hue are measured in OKLab, which matches the eye. */
type Lab = [number, number, number];

const BLACK = '#000000';
const WHITE = '#ffffff';

/** Turns #abc or #AABBCC into #aabbcc. Anything else gives null. */
export function hex(value: string): string | null {
  const v = value.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(v)) return v;
  if (/^#[0-9a-f]{3}$/.test(v)) return '#' + [...v.slice(1)].map((c) => c + c).join('');
  return null;
}

const linear = (colour: string): number[] =>
  [1, 3, 5].map((i) => {
    const c = parseInt(colour.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });

export function toLab(colour: string): Lab {
  const [r, g, b] = linear(colour);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function toRgb([L, a, b]: Lab): number[] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** The nearest colour a screen can show: too strong a colour is softened, keeping its hue. */
export function fromLab([lightness, a, b]: Lab): string {
  const L = Math.min(1, Math.max(0, lightness));
  let rgb = [L, L, L];
  for (let strength = 1; strength >= 0; strength -= 0.02) {
    rgb = toRgb([L, a * strength, b * strength]);
    if (rgb.every((c) => c >= -0.0005 && c <= 1.0005)) break;
  }
  return (
    '#' +
    rgb
      .map((c) => {
        const x = Math.min(1, Math.max(0, c));
        const v = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
        return Math.round(v * 255)
          .toString(16)
          .padStart(2, '0');
      })
      .join('')
  );
}

/** Contrast between two colours, from 1 to 21 (WCAG 2). */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [a, b]
    .map(linear)
    .map(([r, g, bl]) => 0.2126 * r + 0.7152 * g + 0.0722 * bl + 0.05)
    .sort((x, y) => y - x);
  return hi / lo;
}

/** The lowest contrast between a colour and any of the colours behind it. */
export const worst = (colour: string, behind: string[]): number =>
  Math.min(...behind.map((b) => contrast(colour, b)));

/** Moves `from` the way the theme moved `was` to get `became`: a hover shade, a sunken surface. */
export function shift(from: string, was: string, became: string): string {
  const [f, w, n] = [from, was, became].map(toLab);
  let step = n[0] - w[0];
  // No room to go lighter than white or darker than black: go the other way.
  if (f[0] + step > 1.001 || f[0] + step < -0.001) step = -step;
  return fromLab([f[0] + step, f[1] + n[1] - w[1], f[2] + n[2] - w[2]]);
}

/** A wash of `from`, as pale (or as deep, in the dark) as the theme's own wash. */
export function wash(from: string, like: string): string {
  const [, a, b] = toLab(from);
  const [L, x, y] = toLab(like);
  const strength = Math.hypot(a, b);
  const scale = strength < 0.02 ? 0 : Math.min(strength, Math.hypot(x, y)) / strength;
  return fromLab([L, a * scale, b * scale]);
}

/** The nearest lighter or darker shade that reaches `min` contrast. Gives the colour back if it does. */
export function readable(colour: string, behind: string[], min: number): string {
  if (worst(colour, behind) >= min) return colour;
  const [L, a, b] = toLab(colour);
  for (let d = 0.01; d <= 1; d += 0.01) {
    for (const next of [L - d, L + d]) {
      if (next < 0 || next > 1) continue;
      const shade = fromLab([next, a, b]);
      if (worst(shade, behind) >= min) return shade;
    }
  }
  return worst(BLACK, behind) >= worst(WHITE, behind) ? BLACK : WHITE;
}

/** The label colour for a filled button: the theme's own if it reads, or else black or white. */
export function label(own: string, fill: string): string {
  if (contrast(own, fill) >= 4.5) return own;
  return contrast(BLACK, fill) >= contrast(WHITE, fill) ? BLACK : WHITE;
}
