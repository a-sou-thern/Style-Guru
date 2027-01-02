#!/usr/bin/env node
// Style-Guru token lint. Keeps styles on the token contract (styles/tokens.json).
//
//   npx style-guru-lint [paths…] [--themes <dir>]   check a site (default path: src)
//   node tools/lint-tokens.mjs --self               check this repo's own styles and showcase
//
// Errors:
//   raw-colour     a hex, rgb(), hsl() or named colour outside a theme file
//   raw-font       a font-family (or font shorthand) that doesn't use a --font-* token
//   raw-space      a padding, margin or gap with a literal length instead of a --space-* token
//   raw-type       a font-size or font-weight with a literal value instead of a token
//   raw-motion     a transition or animation with a literal duration instead of a --duration-* token
//   unknown-token  var(--x) where --x is neither in the contract nor defined in the scanned files
//                  (a var with a fallback, such as var(--rating, 0), is a per-element input and allowed)
//   theme-missing  (themes only) a theme that doesn't define every contract token
//
// In .css and .scss files the whole file is checked. In .ts files only component `styles` and
// style attributes are checked, and in .html files only style attributes, so ids and URL
// fragments such as #add aren't mistaken for colours.
//
// To allow one line on purpose, end it with the comment: style-guru-lint-ignore
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const contract = JSON.parse(readFileSync(join(root, 'styles/tokens.json'), 'utf8'));
const tokens = new Set(contract.groups.flatMap((g) => g.tokens.map((t) => t.name)));

const args = process.argv.slice(2);
const self = args.includes('--self');
let themesDir = null;
const paths = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--self') continue;
  if (args[i] === '--themes') themesDir = args[++i];
  else paths.push(args[i]);
}
if (self) {
  paths.push(
    join(root, 'styles/base'),
    join(root, 'styles/components'),
    join(root, 'styles/scss'),
    join(root, 'src'),
    join(root, 'angular'),
  );
  themesDir = join(root, 'styles/themes');
} else if (paths.length === 0) {
  paths.push('src');
}

const exts = new Set(['.css', '.scss', '.ts', '.html']);
function walk(p, out = []) {
  if (!existsSync(p)) return out;
  const st = statSync(p);
  if (st.isFile()) {
    if (exts.has(extname(p)) && !p.endsWith('.spec.ts') && !p.endsWith('.generated.ts'))
      out.push(p);
    return out;
  }
  for (const name of readdirSync(p)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    walk(join(p, name), out);
  }
  return out;
}

// Blank out comments but keep line numbers.
const blank = (m) => m.replace(/[^\n]/g, ' ');
function stripComments(text, ext) {
  text = text.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (ext === '.html') text = text.replace(/<!--[\s\S]*?-->/g, blank);
  if (ext === '.scss')
    text = text.replace(/(^|[^:])\/\/[^\n]*/g, (m, p1) => p1 + blank(m.slice(p1.length)));
  return text;
}

// Which parts of a file hold CSS. Returns the text with everything else blanked out.
function cssRegions(text, ext) {
  if (ext === '.css' || ext === '.scss') return text;
  let out = text.replace(/[^\n]/g, ' ');
  const keep = (start, end) => {
    out = out.slice(0, start) + text.slice(start, end) + out.slice(end);
  };
  const patterns =
    ext === '.ts'
      ? [/styles\s*:\s*\[([\s\S]*?)\]\s*[,}]/g, /styles\s*:\s*`([\s\S]*?)`/g, /style="([^"]*)"/g]
      : [/style="([^"]*)"/g, /\[style\.[\w-]+\]="([^"]*)"/g];
  for (const re of patterns) {
    for (const m of text.matchAll(re)) keep(m.index, m.index + m[0].length);
  }
  return out;
}

const named =
  /(?<![\w-])(white|black|red|green|blue|yellow|orange|purple|pink|gray|grey|silver|navy|teal|maroon|olive|lime|aqua|fuchsia)(?![\w-])/;
const colourProps =
  /^\s*(color|background(-color)?|border(-\w+)*|outline(-color)?|fill|stroke|box-shadow|text-shadow|caret-color|accent-color|text-decoration-color|column-rule-color)\s*:/;

const problems = [];
const defined = new Set();
const report = (file, line, rule, msg) => problems.push({ file, line, rule, msg });

const files = paths.flatMap((p) => walk(p));
const themeFiles = themesDir ? walk(themesDir).filter((f) => /\.s?css$/.test(f)) : [];

// Custom properties defined anywhere scanned (site-specific tokens are allowed if defined).
for (const f of [...files, ...themeFiles]) {
  const text = stripComments(readFileSync(f, 'utf8'), extname(f));
  for (const m of text.matchAll(/(--[\w-]+)\s*:/g)) defined.add(m[1]);
}

for (const f of files) {
  const ext = extname(f);
  const raw = readFileSync(f, 'utf8');
  const text = cssRegions(stripComments(raw, ext), ext);
  const rawLines = raw.split('\n');
  text.split('\n').forEach((line, i) => {
    if (!line.trim() || rawLines[i]?.includes('style-guru-lint-ignore')) return;
    const n = i + 1;
    // --swatch is product data (the colour of the product itself), so it may hold a literal colour.
    const scan = line.replace(/--swatch\s*:\s*#[0-9a-fA-F]{3,8}/g, '');
    if (/#[0-9a-fA-F]{3,8}\b/.test(scan) && !/url\(\s*['"]?#/.test(scan)) {
      report(f, n, 'raw-colour', `hex colour: ${line.trim()}`);
    } else if (/\b(rgba?|hsla?|oklch|lab|lch)\(/.test(line)) {
      report(f, n, 'raw-colour', `colour function: ${line.trim()}`);
    } else if (
      (colourProps.test(line) || ext !== '.css') &&
      named.test(line.split(':').slice(1).join(':'))
    ) {
      report(f, n, 'raw-colour', `named colour: ${line.trim()}`);
    }
    const ff = line.match(/font-family\s*:\s*([^;"]+)/);
    if (ff && !/^\s*(var\(--|inherit|unset|initial)/.test(ff[1])) {
      report(f, n, 'raw-font', `font-family without a --font-* token: ${line.trim()}`);
    }
    const fs = line.match(/(?:^|[\s;{"])font\s*:\s*([^;"]+)/);
    if (fs && !/var\(--|^\s*(inherit|unset|initial)/.test(fs[1])) {
      report(f, n, 'raw-font', `font shorthand without a --font-* token: ${line.trim()}`);
    }
    const decl = (prop) => line.match(new RegExp(`(?:^|[\\s;{"])(${prop})\\s*:\\s*([^;"]+)`));
    const literal = (v) => /(?<![\w-])\d*\.?\d+(px|rem|em)\b/.test(v.replace(/var\([^)]*\)/g, ''));
    const sp = decl('(?:padding|margin|gap|row-gap|column-gap)(?:-[a-z-]+)?');
    if (sp && literal(sp[2])) report(f, n, 'raw-space', `use a --space-* token: ${line.trim()}`);
    const fz = decl('font-size');
    if (fz && literal(fz[2])) report(f, n, 'raw-type', `use a --text-* token: ${line.trim()}`);
    const fw = decl('font-weight');
    if (fw && /^\s*\d/.test(fw[2]))
      report(f, n, 'raw-type', `use a --weight-* token: ${line.trim()}`);
    const mo = decl('transition(?:-duration)?|animation(?:-duration)?');
    if (mo && /(?<![\w-.])(?!0m?s\b)\d*\.?\d+m?s\b/.test(mo[2].replace(/var\([^)]*\)/g, ''))) {
      report(f, n, 'raw-motion', `use a --duration-* token: ${line.trim()}`);
    }
    // A var() with a fallback, such as var(--rating, 0), is an input set inline per element: allowed.
    for (const m of line.matchAll(/var\(\s*(--[\w-]+)\s*(,)?/g)) {
      if (!m[2] && !tokens.has(m[1]) && !defined.has(m[1])) {
        report(
          f,
          n,
          'unknown-token',
          `${m[1]} is not in styles/tokens.json and isn't defined here`,
        );
      }
    }
  });
}

// Every theme must fill in every contract token.
for (const f of themeFiles) {
  const text = stripComments(readFileSync(f, 'utf8'), extname(f));
  const has = new Set([...text.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  const missing = [...tokens].filter((t) => !has.has(t));
  if (missing.length) report(f, 1, 'theme-missing', `missing tokens: ${missing.join(', ')}`);
}

const cwd = process.cwd();
for (const p of problems) console.log(`${relative(cwd, p.file)}:${p.line}  ${p.rule}  ${p.msg}`);
if (problems.length) {
  console.log(`\n${problems.length} problem(s). Use a token from styles/tokens.json instead.`);
  process.exit(1);
}
console.log(`style-guru-lint: ${files.length} file(s) and ${themeFiles.length} theme(s) clean.`);
