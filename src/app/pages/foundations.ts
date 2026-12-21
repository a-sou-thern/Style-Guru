import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  afterRenderEffect,
  inject,
  signal,
} from '@angular/core';
import contract from '../../../styles/tokens.json';
import { Theme } from '../shared/theme';
import { Icon } from '../shared/icon';

interface Token {
  name: string;
  type: string;
  use: string;
}

const ICONS = [
  'search',
  'bag',
  'heart',
  'user',
  'menu',
  'close',
  'filter',
  'arrow-right',
  'arrow-left',
  'chevron-down',
  'chevron-right',
  'plus',
  'minus',
  'check',
  'star',
  'truck',
  'return',
  'info',
  'alert',
  'trash',
  'sun',
  'moon',
  'grid',
  'list',
  'lock',
  'tag',
  'mail',
];

@Component({
  selector: 'sg-foundations',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  template: `
    <div class="container section">
      <div class="split split-aside">
        <nav class="sticky stack-tight stack" aria-label="On this page">
          <p class="label muted">Foundations</p>
          @for (s of sections; track s.id) {
            <a class="nav-link" [href]="'/foundations#' + s.id">{{ s.label }}</a>
          }
        </nav>
        <div class="stack-loose stack">
          <header class="stack">
            <h1>Foundations</h1>
            <p class="lead">
              Every value comes from a token, and every theme fills in the same tokens. These are
              read live from the current theme.
            </p>
          </header>

          @for (group of colourGroups; track group.name) {
            <section class="stack" [id]="group.name === 'Surfaces' ? 'colour' : null">
              <h2 class="label">{{ group.name }}</h2>
              <div class="grid grid-dense">
                @for (t of group.tokens; track t.name) {
                  <div class="token-swatch">
                    <div class="token-chip" [style.background]="'var(' + t.name + ')'"></div>
                    <code>{{ t.name }}</code>
                    <span class="numeric small muted">{{ values()[t.name] }}</span>
                    <span class="small">{{ t.use }}</span>
                  </div>
                }
              </div>
            </section>
          }

          <section class="stack" id="type">
            <h2>Type</h2>
            <p class="muted">Six sizes and two weights. Headings use the display font.</p>
            <div class="type-specimen">
              @for (t of typeSizes; track t.token) {
                <div class="type-row">
                  <code>{{ t.token }}</code>
                  <span [class]="t.cls" [style.font-size]="'var(' + t.token + ')'">{{
                    t.sample
                  }}</span>
                </div>
              }
              <div class="type-row">
                <code>--font-numeric</code>
                <span class="numeric">£1,290.00 · SKU 40-118 · 0123456789</span>
              </div>
              <div class="type-row">
                <code>.label</code>
                <span class="label">Free delivery over £250</span>
              </div>
            </div>
          </section>

          <section class="stack" id="space">
            <h2>Spacing</h2>
            <p class="muted">Seven steps on an 8px grid. Every gap, margin and padding uses one.</p>
            <div class="stack-tight stack">
              @for (s of spaces; track s) {
                <div class="space-row">
                  <code>--space-{{ s }}</code>
                  <span class="space-bar" [style.width]="'var(--space-' + s + ')'"></span>
                  <span class="numeric small muted">{{ values()['--space-' + s] }}</span>
                </div>
              }
            </div>
          </section>

          <section class="stack" id="shape">
            <h2>Shape and depth</h2>
            <div class="grid grid-dense">
              <div class="shape-demo" style="border-radius: var(--radius-control)">
                <code>--radius-control</code
                ><span class="numeric small muted">{{ values()['--radius-control'] }}</span>
              </div>
              <div class="shape-demo" style="border-radius: var(--radius-surface)">
                <code>--radius-surface</code
                ><span class="numeric small muted">{{ values()['--radius-surface'] }}</span>
              </div>
              <div class="shape-demo shape-overlay">
                <code>--shadow-overlay</code><span class="small muted">The only shadow</span>
              </div>
            </div>
          </section>

          <section class="stack" id="motion">
            <h2>Motion</h2>
            <p class="muted">Three speeds and one easing curve. Hover a track to see each speed.</p>
            <div class="stack-tight stack">
              @for (d of durations; track d) {
                <div class="motion-row" tabindex="0">
                  <code>{{ d }}</code>
                  <span class="motion-track"
                    ><span class="motion-dot" [style.transition-duration]="'var(' + d + ')'"></span
                  ></span>
                  <span class="numeric small muted">{{ values()[d] }}</span>
                </div>
              }
            </div>
          </section>

          <section class="stack" id="icons">
            <h2>Icons</h2>
            <p class="muted">24px grid, 1.5px strokes, drawn in the text colour.</p>
            <ul class="icon-grid" role="list">
              @for (i of icons; track i) {
                <li>
                  <sg-icon [name]="i" /><code class="small">{{ i }}</code>
                </li>
              }
            </ul>
          </section>
        </div>
      </div>
    </div>
  `,
})
export class FoundationsPage {
  private readonly doc = inject(DOCUMENT);
  private readonly theme = inject(Theme);
  protected readonly colourGroups = (contract.groups as { name: string; tokens: Token[] }[]).filter(
    (g) => g.tokens.every((t) => t.type === 'color'),
  );
  protected readonly sections = [
    { id: 'colour', label: 'Colour' },
    { id: 'type', label: 'Type' },
    { id: 'space', label: 'Spacing' },
    { id: 'shape', label: 'Shape' },
    { id: 'motion', label: 'Motion' },
    { id: 'icons', label: 'Icons' },
  ];
  protected readonly typeSizes = [
    { token: '--text-display', cls: 'display', sample: 'Less, but better' },
    { token: '--text-title', cls: 'title', sample: 'Made to last' },
    { token: '--text-large', cls: '', sample: 'A table radio with one dial' },
    { token: '--text-body', cls: '', sample: 'Recycled aluminium grille, 20 hour battery.' },
    { token: '--text-small', cls: '', sample: 'Free returns within 30 days' },
    { token: '--text-caption', cls: '', sample: 'Ships in 2 to 3 days' },
  ];
  protected readonly spaces = [1, 2, 3, 4, 5, 6, 7];
  protected readonly durations = ['--duration-fast', '--duration-medium', '--duration-slow'];
  protected readonly icons = ICONS;
  protected readonly values = signal<Record<string, string>>({});

  constructor() {
    // Read each token's value from the current theme, again whenever the theme or mode changes.
    afterRenderEffect(() => {
      this.theme.theme();
      this.theme.mode();
      const style = getComputedStyle(this.doc.documentElement);
      const all: Record<string, string> = {};
      for (const g of contract.groups) {
        for (const t of g.tokens) all[t.name] = style.getPropertyValue(t.name).trim();
      }
      this.values.set(all);
    });
  }
}
