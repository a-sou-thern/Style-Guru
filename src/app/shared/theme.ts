import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';

export type ThemeName = 'market' | 'terrain' | 'concrete' | 'dieter';
export type Mode = 'light' | 'dark';

export const THEMES: { id: ThemeName; name: string; note: string }[] = [
  { id: 'market', name: 'Market', note: 'Braun and Swiss: functional, crisp, one orange signal' },
  {
    id: 'terrain',
    name: 'Terrain',
    note: 'Natural and calm: sage and forest greens, a clay accent',
  },
  {
    id: 'concrete',
    name: 'Concrete',
    note: 'Raw and blunt: monospace, hard black rules, acid yellow',
  },
  {
    id: 'dieter',
    name: 'Dieter',
    note: 'After Dieter Rams: quiet greys, one green signal, lower case, geometric icons',
  },
];

const KEY = 'style-guru:theme';
const EDITS = 'style-guru:edits';

/** One theme's edits: what was changed on Foundations, and the CSS that lays it over the theme. */
export interface SavedEdits {
  all: Record<string, string>;
  light: Record<string, string>;
  dark: Record<string, string>;
  css: string;
}

/**
 * Which theme and mode the site shows. Sets data-theme and data-mode on <html>, remembers the
 * choice in this browser, and reads ?theme=terrain&mode=dark from the address so a link can share a
 * particular look.
 */
@Injectable({ providedIn: 'root' })
export class Theme {
  private readonly doc = inject(DOCUMENT);
  readonly theme = signal<ThemeName>('market');
  readonly mode = signal<Mode>('light');
  /** Edits made on Foundations, for each theme that has any. Kept in this browser only. */
  readonly edits = signal<Partial<Record<ThemeName, SavedEdits>>>(this.readEdits());

  constructor() {
    const saved = this.read();
    const params = new URLSearchParams(this.doc.location?.search ?? '');
    const theme = params.get('theme') ?? saved.theme;
    const mode = params.get('mode') ?? saved.mode;
    const prefersDark = this.doc.defaultView?.matchMedia?.('(prefers-color-scheme: dark)').matches;
    if (THEMES.some((t) => t.id === theme)) this.theme.set(theme as ThemeName);
    this.mode.set(mode === 'dark' || mode === 'light' ? mode : prefersDark ? 'dark' : 'light');

    effect(() => {
      const root = this.doc.documentElement;
      root.dataset['theme'] = this.theme();
      root.dataset['mode'] = this.mode();
      try {
        localStorage.setItem(KEY, JSON.stringify({ theme: this.theme(), mode: this.mode() }));
      } catch {
        /* private browsing: nothing to remember */
      }
    });

    // Edited values go in a style element after the themes, so they win over the originals.
    const style = this.doc.head.appendChild(this.doc.createElement('style'));
    effect(() => {
      const edits = this.edits();
      style.textContent = Object.values(edits)
        .map((e) => e.css)
        .join('\n');
      try {
        localStorage.setItem(EDITS, JSON.stringify(edits));
      } catch {
        /* private browsing: the edits last until the page closes */
      }
    });
  }

  toggleMode(): void {
    this.mode.update((m) => (m === 'dark' ? 'light' : 'dark'));
  }

  private readEdits(): Partial<Record<ThemeName, SavedEdits>> {
    try {
      const saved = JSON.parse(localStorage.getItem(EDITS) ?? '{}');
      const whole = (e?: SavedEdits) =>
        !!(e?.all && e.light && e.dark && typeof e.css === 'string');
      return Object.fromEntries(
        THEMES.filter((t) => whole(saved[t.id])).map((t) => [t.id, saved[t.id]]),
      );
    } catch {
      return {};
    }
  }

  private read(): { theme?: string; mode?: string } {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? '{}');
    } catch {
      return {};
    }
  }
}
