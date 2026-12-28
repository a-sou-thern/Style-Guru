#!/usr/bin/env node
// Checks the chart colours of every theme, light and dark:
//   apart     any two series colours, and each series against the grey one, can be told apart in full
//             colour vision and with red-blind and green-blind vision (Machado and others, 2009)
//   visible   each colour has at least 3:1 contrast with the page and with panels (WCAG 1.4.11)
// Distances are in OKLab, times 100. Run by: npm run lint:tokens
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const themes = join(dirname(fileURLToPath(import.meta.url)), '../styles/themes');
const MIN = { full: 15, redBlind: 8, greenBlind: 8 };
const MIN_GREY = { full: 11, redBlind: 6, greenBlind: 6 };
const SERIES = [1, 2, 3, 4, 5].map((n) => `--color-chart-${n}`);
const GREY = '--color-chart-muted';

const linear = (hex) =>
  [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
const matrices = {
  redBlind: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  greenBlind: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
};
const see = (rgb, how) =>
  how === 'full'
    ? rgb
    : matrices[how].map((r) =>
        Math.min(1, Math.max(0, r[0] * rgb[0] + r[1] * rgb[1] + r[2] * rgb[2])),
      );
function oklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
const distance = (a, b, how) => {
  const [x, y] = [a, b].map((c) => oklab(see(linear(c), how)));
  return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
};
const contrast = (a, b) => {
  const [hi, lo] = [a, b]
    .map(linear)
    .map(([r, g, bl]) => 0.2126 * r + 0.7152 * g + 0.0722 * bl + 0.05)
    .sort((x, y) => y - x);
  return hi / lo;
};

const problems = [];
let looks = 0;
for (const file of readdirSync(themes).filter((f) => f.endsWith('.css'))) {
  const css = readFileSync(join(themes, file), 'utf8');
  const [light, dark] = css.split(/\[data-mode=["']dark["']\]\s*\{/);
  for (const [mode, text] of Object.entries({ light, dark })) {
    looks++;
    const where = `${file} ${mode}`;
    const colour = (name) => text?.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})\\b`, 'i'))?.[1];
    const names = [...SERIES, GREY];
    const missing = [...names, '--color-bg', '--color-surface'].filter((n) => !colour(n));
    if (missing.length) {
      problems.push(`${where}: needs a six-digit hex for ${missing.join(', ')}`);
      continue;
    }
    names.forEach((a, i) => {
      for (const surface of ['--color-bg', '--color-surface']) {
        const ratio = contrast(colour(a), colour(surface));
        if (ratio < 3) {
          problems.push(`${where}: ${a} has ${ratio.toFixed(2)}:1 on ${surface}; needs 3:1`);
        }
      }
      for (const b of names.slice(i + 1)) {
        for (const [how, min] of Object.entries(b === GREY ? MIN_GREY : MIN)) {
          const d = distance(colour(a), colour(b), how);
          if (d < min) {
            problems.push(
              `${where}: ${a} and ${b} are too alike (${how} ${d.toFixed(1)}; needs ${min})`,
            );
          }
        }
      }
    });
  }
}
for (const p of problems) console.log(p);
if (problems.length) process.exit(1);
console.log(`chart colours: ${looks} looks clean.`);
