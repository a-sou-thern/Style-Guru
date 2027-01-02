import { Injectable, computed, inject, signal } from '@angular/core';
import { Theme, type SavedEdits, type ThemeName } from '../shared/theme';
import { label, readable, shift, wash, worst } from './colour';
import {
  ORIGINALS,
  TOKENS,
  clean,
  file,
  open,
  rules,
  type ThemeValues,
  type Values,
} from './theme-files';

type Edits = Omit<SavedEdits, 'css'>;

/** The colours to choose. The rest follow them until you change one yourself. */
export const MAIN_COLOURS = [
  '--color-bg',
  '--color-surface',
  '--color-text',
  '--color-text-muted',
  '--color-line',
  '--color-accent',
  '--color-success',
  '--color-warning',
  '--color-danger',
];
/** Controls that change several tokens at once. Each is a multiplier, kept beside the real tokens. */
export type Scale = 'scale-type' | 'scale-space' | 'scale-motion';

const round = (n: number, to: number) => Math.round(n / to) * to;
const SCALES: Record<Scale, { tokens: RegExp; apply: (value: string, by: number) => string }> = {
  'scale-type': {
    tokens: /^--text-(caption|small|body|large|title|display)$/,
    apply: (value, by) =>
      value.replace(/[\d.]+(?=rem|vw|px)/g, (n) => String(+(+n * by).toFixed(4))),
  },
  // Stays on the 4px half-steps of the grid.
  'scale-space': {
    tokens: /^--space-/,
    apply: (value, by) =>
      value.replace(/[\d.]+(?=px)/g, (n) => String(Math.max(4, round(+n * by, 4)))),
  },
  'scale-motion': {
    tokens: /^--duration-/,
    apply: (value, by) => value.replace(/[\d.]+(?=ms)/g, (n) => String(round(+n * by, 10))),
  },
};
const SCALE_NAMES = Object.keys(SCALES) as Scale[];

const BEHIND = ['--color-bg', '--color-surface'];
/** Which colours each one is read against, and the contrast it needs (WCAG 2.2 AA). */
const READ_ON: Record<string, { on: string[]; min: number }> = {
  '--color-text': { on: [...BEHIND, '--color-surface-sunken'], min: 4.5 },
  '--color-text-muted': { on: BEHIND, min: 4.5 },
  '--color-on-accent': { on: ['--color-accent'], min: 4.5 },
  '--color-on-inverse': { on: ['--color-inverse'], min: 4.5 },
  '--color-accent-text': { on: BEHIND, min: 3 },
  '--color-success': { on: BEHIND, min: 4.5 },
  '--color-warning': { on: BEHIND, min: 4.5 },
  '--color-danger': { on: BEHIND, min: 4.5 },
  '--color-info': { on: BEHIND, min: 4.5 },
  '--color-sale': { on: BEHIND, min: 4.5 },
  '--color-line-strong': { on: BEHIND, min: 3 },
  '--color-focus': { on: BEHIND, min: 3 },
  ...Object.fromEntries(
    ['1', '2', '3', '4', '5', 'muted'].map((n) => [`--color-chart-${n}`, { on: BEHIND, min: 3 }]),
  ),
};

export interface Check {
  ratio: number;
  ok: boolean;
  /** The nearest shade that is easy enough to read. */
  suggestion: string;
}

/** Fills in the values that follow from the ones that were chosen. */
export function follow(base: Values, chosen: Values): Values {
  const v = { ...base, ...chosen };
  const changed = (t: string) => v[t] !== base[t];
  const set = (t: string, value: string) => {
    if (!(t in chosen)) v[t] = value;
  };
  const shifted = (t: string, from: string) => set(t, shift(v[from], base[from], base[t]));

  if (changed('--color-bg')) shifted('--color-surface-sunken', '--color-bg');
  if (changed('--color-surface')) shifted('--color-surface-raised', '--color-surface');
  if (changed('--color-text')) {
    for (const t of ['--color-line-strong', '--color-focus', '--color-inverse']) {
      shifted(t, '--color-text');
    }
  }
  if (changed('--color-inverse')) {
    shifted('--color-inverse-hover', '--color-inverse');
    set('--color-on-inverse', label(v['--color-on-inverse'], v['--color-inverse']));
  }
  if (changed('--color-line')) shifted('--color-chart-grid', '--color-line');
  if (changed('--color-accent')) {
    shifted('--color-accent-hover', '--color-accent');
    shifted('--color-accent-text', '--color-accent');
    set('--color-accent-soft', wash(v['--color-accent'], base['--color-accent-soft']));
    set('--color-on-accent', label(v['--color-on-accent'], v['--color-accent']));
    if (base['--color-chart-1'] === base['--color-accent']) {
      set('--color-chart-1', v['--color-accent']);
    }
    // A sale colour is either the theme's danger red or a shade of its accent.
    if (base['--color-sale'] !== base['--color-danger']) shifted('--color-sale', '--color-accent');
  }
  for (const t of ['success', 'warning', 'danger', 'info'].map((n) => `--color-${n}`)) {
    if (changed(t)) set(`${t}-soft`, wash(v[t], base[`${t}-soft`]));
  }
  if (base['--color-sale'] === base['--color-danger']) set('--color-sale', v['--color-danger']);
  const like = ['--color-text', '--color-accent', '--color-accent-text'].find(
    (t) => base[t] === base['--color-rating'],
  );

  // Keep the ones nobody chose easy to read against whatever is behind them now.
  for (const [t, { on, min }] of Object.entries(READ_ON)) {
    if (MAIN_COLOURS.includes(t) || !(changed(t) || on.some(changed))) continue;
    // Some themes start a little under for large text. Never ask for less than they had.
    const had = worst(
      base[t],
      on.map((b) => base[b]),
    );
    const target = t === '--color-accent-text' ? Math.min(4.5, Math.max(min, had)) : min;
    set(
      t,
      readable(
        v[t],
        on.map((b) => v[b]),
        target,
      ),
    );
  }
  if (like) set('--color-rating', v[like]);
  return v;
}

/**
 * Edits the current theme's values. Only what someone chose is kept; everything else is worked out
 * again each time. Colours belong to light or dark, whichever is showing. The rest belong to both.
 */
@Injectable({ providedIn: 'root' })
export class ThemeEditor {
  private readonly theme = inject(Theme);
  readonly editing = signal(false);
  private readonly history = signal<Partial<Record<ThemeName, SavedEdits>>[]>([]);
  private last = { key: '', time: 0 };

  private readonly original = computed(() => ORIGINALS[this.theme.theme()]);
  private readonly edits = computed<Edits>(
    () => this.theme.edits()[this.theme.theme()] ?? { all: {}, light: {}, dark: {} },
  );
  private readonly both = computed(() => this.work(this.theme.theme(), this.edits()));

  /** Every value in the look that is showing. */
  readonly values = computed(() => this.both()[this.theme.mode()]);
  readonly count = computed(() => {
    const { all, light, dark } = this.edits();
    return [all, light, dark].reduce((n, part) => n + Object.keys(part).length, 0);
  });
  readonly canUndo = computed(() => this.history().length > 0);
  readonly checks = computed(() => {
    const v = this.values();
    const checks: Record<string, Check> = {};
    for (const [t, { on, min }] of Object.entries(READ_ON)) {
      const behind = on.map((b) => v[b]);
      const ratio = worst(v[t], behind);
      checks[t] = { ratio, ok: ratio >= min, suggestion: readable(v[t], behind, min) };
    }
    return checks;
  });
  readonly problems = computed(() =>
    Object.entries(this.checks())
      .filter(([, c]) => !c.ok)
      .map(([t]) => TOKENS[t]),
  );

  /** Whether someone chose this value, rather than it following from another. */
  isChosen(key: string): boolean {
    return key in this.edits()[this.part(key)];
  }

  scale(name: Scale): number {
    return Number(this.edits().all[name] ?? 1);
  }

  /** The theme being edited, such as "Market". */
  readonly name = computed(() => {
    const theme = this.theme.theme();
    return theme.charAt(0).toUpperCase() + theme.slice(1);
  });
  readonly changes = computed(() => {
    const n = this.count();
    return n ? `${n} ${n === 1 ? 'change' : 'changes'}` : 'No changes yet';
  });

  /** Sets a value. Returns false, and changes nothing, if the value can't be used. */
  set(key: string, value: string): boolean {
    const scale = SCALE_NAMES.includes(key as Scale);
    const good = scale ? value : clean(key, value);
    if (good === null) return false;
    const part = this.part(key);
    const own = scale ? '1' : this.original()[part === 'dark' ? 'dark' : 'light'][key];
    const edits = this.edits();
    const values = { ...edits[part] };
    // Back to where it started is not a change, unless it would otherwise follow another value.
    delete values[key];
    const followed = scale ? '1' : this.work(this.theme.theme(), { ...edits, [part]: values });
    const without = typeof followed === 'string' ? followed : followed[this.theme.mode()][key];
    if (good !== own || without !== own) values[key] = good;
    this.save(key, { ...edits, [part]: values });
    return true;
  }

  reset(key: string): void {
    const part = this.part(key);
    const values = { ...this.edits()[part] };
    delete values[key];
    this.save('', { ...this.edits(), [part]: values });
  }

  resetAll(): void {
    this.save('', { all: {}, light: {}, dark: {} });
  }

  undo(): void {
    const before = this.history().at(-1);
    if (!before) return;
    this.history.update((h) => h.slice(0, -1));
    this.last = { key: '', time: 0 };
    this.theme.edits.set(before);
  }

  /** The current theme with its edits, as a theme file. */
  download(name: string): string {
    const { light, dark } = this.both();
    return file(name, this.theme.theme(), { light, dark });
  }

  /** Lays the values of an opened file over the current theme. Says how it went. */
  open(css: string): string {
    const found = open(css);
    if (!found) return "That isn't a Style-Guru theme file.";
    const own = this.original();
    const next: Edits = { all: {}, light: {}, dark: {} };
    for (const mode of ['light', 'dark'] as const) {
      const base = mode === 'light' ? own.light : { ...own.light, ...own.dark };
      for (const [name, value] of Object.entries(found.values[mode])) {
        const part = this.part(name, mode);
        if (part === 'all' && mode === 'dark') continue;
        if (base[name] !== value) next[part][name] = value;
      }
      // A value left as it was is a choice too, when others would have moved it.
      if (Object.keys(next[mode]).length) {
        const followed = follow(base, next[mode]);
        for (const [name, value] of Object.entries(found.values[mode])) {
          if (this.part(name, mode) === mode && followed[name] !== value) next[mode][name] = value;
        }
      }
    }
    this.save('', next);
    const missed = found.skipped === 1 ? '1 value' : `${found.skipped} values`;
    return found.skipped ? `Opened. ${missed} couldn't be used.` : 'Opened.';
  }

  /** Values that differ between light and dark are edited separately. */
  private part(key: string, mode = this.theme.mode()): keyof Edits {
    return key in this.original().dark ? mode : 'all';
  }

  private work(theme: ThemeName, edits: Edits): ThemeValues {
    const own = ORIGINALS[theme];
    const shared = { ...own.light };
    for (const name of SCALE_NAMES) {
      const by = Number(edits.all[name] ?? 1);
      if (by === 1) continue;
      for (const t of Object.keys(shared).filter((k) => SCALES[name].tokens.test(k))) {
        shared[t] = SCALES[name].apply(shared[t], by);
      }
    }
    for (const [key, value] of Object.entries(edits.all)) {
      if (TOKENS[key]) shared[key] = value;
    }
    return {
      light: follow(shared, edits.light),
      dark: follow({ ...shared, ...own.dark }, edits.dark),
    };
  }

  private save(key: string, edits: Edits): void {
    const theme = this.theme.theme();
    const now = Date.now();
    // Dragging a slider or a colour is one step to undo, not hundreds.
    const same = key !== '' && key === this.last.key && now - this.last.time < 1000;
    if (!same) this.history.update((h) => [...h.slice(-49), this.theme.edits()]);
    this.last = { key, time: now };

    const all = { ...this.theme.edits() };
    if ([edits.all, edits.light, edits.dark].some((part) => Object.keys(part).length)) {
      const own = ORIGINALS[theme];
      const { light, dark } = this.work(theme, edits);
      const css = rules(theme, {
        light: different(light, own.light),
        dark: different(dark, { ...own.light, ...own.dark }, own.dark),
      });
      all[theme] = { ...edits, css };
    } else {
      delete all[theme];
    }
    this.theme.edits.set(all);
  }
}

/** The values that moved. With `only`, just the tokens it names. */
const different = (values: Values, from: Values, only: Values = values): Values =>
  Object.fromEntries(Object.entries(values).filter(([t, v]) => t in only && v !== from[t]));
