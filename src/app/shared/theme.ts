import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';

export type ThemeName = 'market' | 'atelier';
export type Mode = 'light' | 'dark';

export const THEMES: { id: ThemeName; name: string; note: string }[] = [
  { id: 'market', name: 'Market', note: 'Braun and Swiss: functional, crisp, one orange signal' },
  { id: 'atelier', name: 'Atelier', note: 'B&O and Japanese: warm, airy, serif, a touch of brass' },
];

const KEY = 'style-guru:theme';

/**
 * Which theme and mode the site shows. Sets data-theme and data-mode on <html>, remembers the
 * choice in this browser, and reads ?theme=atelier&mode=dark from the address so a link can share a
 * particular look.
 */
@Injectable({ providedIn: 'root' })
export class Theme {
  private readonly doc = inject(DOCUMENT);
  readonly theme = signal<ThemeName>('market');
  readonly mode = signal<Mode>('light');

  constructor() {
    const saved = this.read();
    const params = new URLSearchParams(this.doc.location?.search ?? '');
    const theme = params.get('theme') ?? saved.theme;
    const mode = params.get('mode') ?? saved.mode;
    const prefersDark = this.doc.defaultView?.matchMedia?.('(prefers-color-scheme: dark)').matches;
    if (theme === 'market' || theme === 'atelier') this.theme.set(theme);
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
  }

  toggleMode(): void {
    this.mode.update((m) => (m === 'dark' ? 'light' : 'dark'));
  }

  private read(): { theme?: string; mode?: string } {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? '{}');
    } catch {
      return {};
    }
  }
}
