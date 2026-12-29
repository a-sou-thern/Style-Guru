import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
} from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';
import { EXAMPLES, type Example } from '../data/examples';
import { Cart } from '../shared/cart';
import { ChartDemo } from '../shared/chart-demo';
import { Icon } from '../shared/icon';

/** The two catalogue pages. They share everything but their words and their groups. */
const CATALOGUES = {
  components: {
    title: 'Components',
    lead: 'Plain HTML and Style-Guru classes. What you see is the code below it, so you can copy it into any site.',
    groups: [
      { name: 'Actions', note: 'Buttons and the things you press.' },
      { name: 'Forms', note: 'Fields, choices and quantities.' },
      { name: 'Shop', note: 'Cards, prices, pickers and the bag.' },
      { name: 'Navigation', note: 'Getting around the site.' },
      { name: 'Feedback', note: 'Alerts, badges and progress.' },
      { name: 'Overlays', note: 'Drawers, dialogs and tooltips.' },
      { name: 'Content', note: 'Words, pictures and tables.' },
    ],
  },
  charts: {
    title: 'Charts',
    lead: 'Angular components that draw from your data, in three sizes. Point, tap or use the arrow keys to read a value, or swap a chart for its table.',
    groups: [
      { name: 'Numbers', note: 'Single figures, goals and exact values.' },
      { name: 'Over time', note: 'What changed, and where it is heading.' },
      { name: 'Side by side', note: 'Amounts, gaps and shares.' },
      { name: 'Patterns and links', note: 'Where things cluster, rank and connect.' },
    ],
  },
} as const;

@Component({
  selector: 'sg-components',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartDemo, Icon],
  host: { '(click)': 'onClick($event)', '(submit)': '$event.preventDefault()' },
  template: `
    <div class="container section">
      <div class="split split-aside">
        <nav class="sticky stack-tight stack toc" [attr.aria-label]="catalogue().title">
          @for (g of groups(); track g.name) {
            <p class="label muted">{{ g.name }}</p>
            @for (e of g.items; track e.id) {
              <a class="nav-link" [href]="'/' + page() + '#' + e.id">{{ e.name }}</a>
            }
          }
        </nav>
        <div class="stack-loose stack">
          <header class="stack">
            <h1>{{ catalogue().title }}</h1>
            <p class="lead">{{ catalogue().lead }}</p>
          </header>
          @for (g of groups(); track g.name; let n = $index) {
            <section class="stack-loose stack">
              <header class="section-header">
                <span class="section-marker">{{ letters[n] }}</span>
                <div class="section-header-text">
                  <h2 class="section-title">{{ g.name }}</h2>
                  <p class="section-subtitle">{{ g.note }}</p>
                </div>
              </header>
              @for (e of g.items; track e.id) {
                <article class="example" [id]="e.id">
                  <div class="example-head">
                    <h3>{{ e.name }}</h3>
                    <p class="muted small">{{ e.note }}</p>
                  </div>
                  @if (e.demo) {
                    <div class="example-demo"><sg-chart-demo [name]="e.demo" /></div>
                  } @else {
                    <div class="example-demo" [innerHTML]="html[e.id]"></div>
                  }
                  <details class="example-code">
                    <summary class="label">{{ e.demo ? 'Angular' : 'HTML' }}</summary>
                    <div class="code">
                      <button
                        class="button button-s button-outline code-copy"
                        type="button"
                        [attr.data-copy]="e.id"
                      >
                        <sg-icon name="copy" extra="icon-lead" /><span>Copy</span>
                      </button>
                      <pre><code>{{ e.html }}</code></pre>
                    </div>
                  </details>
                </article>
              }
            </section>
          }
        </div>
      </div>
    </div>
  `,
})
export class ComponentsPage {
  private readonly cart = inject(Cart);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly letters = 'ABCDEFGHIJ';
  /** Which catalogue to show. The route sets it. */
  readonly page = input<keyof typeof CATALOGUES>('components');
  protected readonly catalogue = computed(() => CATALOGUES[this.page()]);
  protected readonly groups = computed(() =>
    this.catalogue().groups.map((g) => ({
      ...g,
      items: EXAMPLES.filter((e) => e.group === g.name),
    })),
  );
  // The examples are this repo's own static HTML, written above; nothing from users goes in.
  protected readonly html: Record<string, SafeHtml> = Object.fromEntries(
    EXAMPLES.map((e: Example) => [e.id, inject(DomSanitizer).bypassSecurityTrustHtml(e.html)]),
  );

  /** Shows "Copied" and a tick on a Copy button for a moment. */
  private flashCopied(el: HTMLElement): void {
    const label = el.querySelector('span');
    const icon = el.querySelector('use');
    if (label) label.textContent = 'Copied';
    icon?.setAttribute('href', 'icons.svg#check');
    setTimeout(() => {
      if (label) label.textContent = 'Copy';
      icon?.setAttribute('href', 'icons.svg#copy');
    }, 1600);
  }

  /** Wires up the data-demo attributes in the examples. A real site does this in its components. */
  protected onClick(event: MouseEvent): void {
    const el = (event.target as HTMLElement).closest<HTMLElement>('[data-demo], [data-copy]');
    if (!el) return;
    const copy = el.dataset['copy'];
    if (copy) {
      const source = EXAMPLES.find((e) => e.id === copy)?.html ?? '';
      navigator.clipboard?.writeText(source).then(() => this.flashCopied(el));
      return;
    }
    switch (el.dataset['demo']) {
      case 'copy-code': {
        // Copy the result: one line per .code-line, leaving out the lines a diff removes.
        const lines = Array.from(
          el.closest('.code-block')?.querySelectorAll('.code-line:not(.code-del)') ?? [],
        );
        const text = lines
          .map((line) => {
            const copy = line.cloneNode(true) as HTMLElement;
            copy.querySelectorAll('.sr-only').forEach((n) => n.remove());
            return copy.textContent ?? '';
          })
          .join('\n');
        navigator.clipboard?.writeText(text).then(() => this.flashCopied(el));
        break;
      }
      case 'toggle':
        el.setAttribute('aria-pressed', String(el.getAttribute('aria-pressed') !== 'true'));
        break;
      case 'reveal': {
        const input = el.parentElement?.querySelector('input');
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        el.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        el.querySelector('use')?.setAttribute('href', 'icons.svg#' + (show ? 'eye-off' : 'eye'));
        break;
      }
      case 'mega': {
        const open = el.getAttribute('aria-expanded') !== 'true';
        el.setAttribute('aria-expanded', String(open));
        el.parentElement?.parentElement
          ?.querySelector('.mega')
          ?.setAttribute('data-open', String(open));
        break;
      }
      case 'single':
        el.parentElement
          ?.querySelectorAll('[aria-pressed]')
          .forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
        break;
      case 'radio':
        el.closest('[role=radiogroup]')
          ?.querySelectorAll('[role=radio]')
          .forEach((b) => b.setAttribute('aria-checked', String(b === el)));
        break;
      case 'tab':
        el.closest('[role=tablist]')
          ?.querySelectorAll('[role=tab]')
          .forEach((b) => b.setAttribute('aria-selected', String(b === el)));
        break;
      case 'loading':
        el.classList.add('is-loading');
        el.setAttribute('aria-busy', 'true');
        setTimeout(() => {
          el.classList.remove('is-loading');
          el.removeAttribute('aria-busy');
        }, 1800);
        break;
      case 'toast':
        this.cart.toast('Added to your bag');
        break;
      case 'open':
        this.host.nativeElement
          .querySelector<HTMLDialogElement>('#' + el.dataset['target'])
          ?.showModal();
        break;
      case 'close':
        el.closest('dialog')?.close();
        break;
      case 'stepper': {
        const button = (event.target as HTMLElement).closest('button');
        const input = el.querySelector('input');
        if (!button || !input) return;
        const step = button === el.querySelector('button') ? -1 : 1;
        input.value = String(Math.min(9, Math.max(1, Number(input.value) + step)));
        break;
      }
    }
  }
}
