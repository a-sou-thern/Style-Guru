import MORE_FONTS from '../../../styles/fonts/more-fonts.json';
import moreFonts from '../../../styles/fonts/more-fonts.css' with { loader: 'text' };
import contract from '../../../styles/tokens.json';
import concrete from '../../../styles/themes/concrete.css' with { loader: 'text' };
import dieter from '../../../styles/themes/dieter.css' with { loader: 'text' };
import market from '../../../styles/themes/market.css' with { loader: 'text' };
import terrain from '../../../styles/themes/terrain.css' with { loader: 'text' };
import type { ThemeName } from '../shared/theme';
import { hex } from './colour';

export type Values = Record<string, string>;
/** What a theme file holds. `dark` has only the tokens that differ from light. */
export interface ThemeValues {
  light: Values;
  dark: Values;
}
export interface Token {
  name: string;
  type: string;
  use: string;
}

const FILES: Record<ThemeName, string> = { market, terrain, concrete, dieter };
export const TOKENS: Record<string, Token> = Object.fromEntries(
  contract.groups.flatMap((g) => g.tokens).map((t) => [t.name, t]),
);

const LIGHT = /(\[data-theme=['"])[\w-]+(['"]\]\s*\{)([^}]*)(\})/;
const DARK = /(\[data-theme=['"])[\w-]+(['"]\]\[data-mode=['"]dark['"]\]\s*\{)([^}]*)(\})/;
const VALUE = /(--[\w-]+)(\s*:\s*)([^;]+);/g;
const withoutComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

function read(block = ''): Values {
  const values: Values = {};
  for (const [, name, , value] of block.matchAll(VALUE)) {
    if (TOKENS[name]) values[name] = value.replace(/\s+/g, ' ').trim();
  }
  return values;
}

function parse(css: string): ThemeValues {
  const text = withoutComments(css);
  return { light: read(LIGHT.exec(text)?.[3]), dark: read(DARK.exec(text)?.[3]) };
}

/** Each theme as it is in its file, before any edits. */
export const ORIGINALS = Object.fromEntries(
  Object.entries(FILES).map(([name, css]) => [name, parse(css)]),
) as Record<ThemeName, ThemeValues>;

export interface Font {
  name: string;
  stack: string;
}
/** Every font to choose from, by the name of the first in its stack: the themes' and a few more. */
export const FONTS: Font[] = [
  ...new Set(
    Object.values(ORIGINALS).flatMap(({ light }) =>
      ['--font-text', '--font-display', '--font-numeric', '--font-mono'].map((t) => light[t]),
    ),
  ),
]
  .map((stack) => ({ name: stack.split(',')[0].replaceAll("'", ''), stack }))
  .filter((f, i, all) => all.findIndex((g) => g.name === f.name) === i)
  .map((f) => (f.name === 'ui-monospace' ? { ...f, name: 'System mono' } : f))
  .concat(MORE_FONTS)
  .sort((a, b) => a.name.localeCompare(b.name));
/** The same fonts by kind, which is the last word of the stack. */
export const FONT_KINDS = [
  { name: 'Sans', fonts: FONTS.filter((f) => f.stack.endsWith(' sans-serif')) },
  { name: 'Serif', fonts: FONTS.filter((f) => f.stack.endsWith(' serif')) },
  { name: 'Mono', fonts: FONTS.filter((f) => f.stack.endsWith(' monospace')) },
];

const KEYWORDS: Record<string, string[]> = {
  '--label-case': ['none', 'uppercase', 'lowercase', 'capitalize'],
  '--icon-cap': ['round', 'butt', 'square'],
  '--icon-join': ['round', 'miter', 'bevel'],
};
export const keywords = (token: string): string[] => KEYWORDS[token] ?? [];

/** The CSS property that says whether a value makes sense for a token. */
const PROPERTY: Record<string, string> = {
  color: 'color',
  font: 'font-family',
  time: 'transition-duration',
  easing: 'transition-timing-function',
  shadow: 'box-shadow',
  number: 'line-height',
};

/** Tidies a typed or loaded value. Gives null if it isn't a value this token can take. */
export function clean(name: string, value: string): string | null {
  const token = TOKENS[name];
  const v = value.replace(/\s+/g, ' ').trim();
  // Only plain values: nothing that could end the rule, load a file or point at another token.
  if (!token || !v || /[;{}<>@\\!]|\/\*|url\(|var\(|^(inherit|initial|unset|revert.*)$/i.test(v)) {
    return null;
  }
  if (token.type === 'keyword') return keywords(name).includes(v) ? v : null;
  if (token.type === 'color') {
    const plain = hex(v);
    // Only the backdrop is see-through. The rest have to be solid, so contrast can be measured.
    if (plain || name !== '--color-scrim') return plain;
  }
  if (token.type === 'length') {
    // Letter spacing is the one length that can be negative.
    const property = name.startsWith('--tracking') ? 'letter-spacing' : 'width';
    if (/%|auto|content/.test(v) || !CSS.supports(property, v)) return null;
    return v;
  }
  if (token.type === 'number' && !/^\d*\.?\d+$/.test(v)) return null;
  return CSS.supports(PROPERTY[token.type], v) ? v : null;
}

/** Reads a theme file someone opened. Gives null if it isn't one. Skips values it can't use. */
export function open(css: string): { values: ThemeValues; skipped: number } | null {
  const found = parse(css);
  if (!Object.keys(found.light).length) return null;
  let skipped = 0;
  const check = (values: Values): Values =>
    Object.fromEntries(
      Object.entries(values).flatMap(([name, value]) => {
        const good = clean(name, value);
        if (good === null) skipped++;
        return good === null ? [] : [[name, good]];
      }),
    );
  return { values: { light: check(found.light), dark: check(found.dark) }, skipped };
}

/** The rules that lay changed values over a theme. */
export function rules(theme: string, { light, dark }: ThemeValues): string {
  const list = (values: Values) =>
    Object.entries(values)
      .map(([name, value]) => `${name}: ${value};`)
      .join(' ');
  return (
    `[data-theme='${theme}'] { ${list(light)} }\n` +
    `@media screen { [data-theme='${theme}'][data-mode='dark'] { ${list(dark)} } }`
  );
}

const FONT_FACE = /@font-face\s*\{[^}]*\}/g;

/** A whole theme file: the theme it started from, with the changed values in place. */
export function file(name: string, from: ThemeName, { light, dark }: ThemeValues): string {
  const fill = (values: Values) => (_: string, open: string, close: string, body: string) =>
    open +
    name +
    close +
    body.replace(VALUE, (line: string, token: string, colon: string) =>
      values[token] ? `${token}${colon}${values[token]};` : line,
    ) +
    '}';
  const css = FILES[from];
  const start = css.search(LIGHT);
  const body = css
    .slice(start)
    .replace(DARK, fill(dark))
    .replace(LIGHT, fill(light))
    // Notes such as "shape: gentle corners" may no longer be true.
    .replace(/(\/\* -+ (?!colour)\w+): [^*]*?( -+ \*\/)/g, '$1$2');
  const used = Object.entries({ ...ORIGINALS[from].light, ...light })
    .filter(([token]) => token.startsWith('--font-'))
    .map(([, stack]) => stack)
    .join();
  const faces = [
    ...new Set([...Object.values(FILES), moreFonts].flatMap((text) => text.match(FONT_FACE) ?? [])),
  ].filter((face) => used.includes(/font-family:\s*('[^']+')/.exec(face)?.[1] ?? '\n'));
  return `/* ${name} theme
   Made in the Style-Guru editor, starting from ${from}. It fills in every token in
   styles/tokens.json, for light and dark mode.

   Its fonts load from ../fonts, so keep it in styles/themes/, or change those paths.
   Use: <html data-theme="${name}"> (add data-mode="dark" for dark mode). */

${faces.join('\n')}${faces.length ? '\n\n' : ''}${body}`;
}
