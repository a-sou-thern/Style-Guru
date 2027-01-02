import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { CATALOGUES, type CataloguePage } from '../data/catalogue';
import { EXAMPLES } from '../data/examples';
import { CatalogueNav } from '../layout/catalogue-nav';
import { Cart } from '../shared/cart';
import { ChartDemo } from '../shared/chart-demo';
import { Icon } from '../shared/icon';

/** One group of the Interface, Content, Shop or Charts pages: each example live, with its code to copy. */
@Component({
  selector: 'sg-catalogue-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CatalogueNav, ChartDemo, Icon, RouterLink],
  host: {
    '(click)': 'onClick($event)',
    '(input)': 'onInput($event)',
    '(keydown)': 'onKey($event)',
    '(submit)': '$event.preventDefault()',
  },
  template: `
    <div class="container section">
      <div class="split split-aside">
        <sg-catalogue-nav [page]="page()" [current]="group()" />
        <div class="stack-loose stack">
          <header class="stack">
            <nav class="breadcrumb" aria-label="Breadcrumb">
              <ol>
                <li>
                  <a [routerLink]="['/', page()]">{{ catalogue().title }}</a>
                </li>
                <li>
                  <a aria-current="page">{{ open().name }}</a>
                </li>
              </ol>
            </nav>
            <div class="section-header">
              <!-- The number this group has on the gallery page. -->
              <span class="section-marker" aria-hidden="true">{{ index() + 1 }}</span>
              <div class="section-header-text">
                <h1>{{ open().name }}</h1>
                <p class="lead">{{ open().note }}</p>
              </div>
            </div>
          </header>
          @for (e of open().items; track e.id) {
            <article class="example stack-loose stack" [id]="e.id">
              <header class="section-header">
                <span class="section-marker section-marker-part" aria-hidden="true"
                  >{{ index() + 1 }}.{{ $index + 1 }}</span
                >
                <div class="section-header-text">
                  <h2 class="section-title">{{ e.name }}</h2>
                  <p class="section-subtitle">{{ e.note }}</p>
                </div>
              </header>
              <div class="example-box">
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
                    <pre><code>{{ e.code ?? e.html }}</code></pre>
                  </div>
                </details>
              </div>
            </article>
          }
          <nav class="prev-next" aria-label="More groups">
            @if (previous(); as g) {
              <a class="prev-next-link" [routerLink]="['/', page(), g.slug]" rel="prev">
                <span class="label muted"><sg-icon name="arrow-left" /> Previous</span>
                <span class="prev-next-title">{{ g.name }}</span>
              </a>
            }
            @if (next(); as g) {
              <a
                class="prev-next-link prev-next-forward"
                [routerLink]="['/', page(), g.slug]"
                rel="next"
              >
                <span class="label muted">Next <sg-icon name="arrow-right" /></span>
                <span class="prev-next-title">{{ g.name }}</span>
              </a>
            }
          </nav>
        </div>
      </div>
    </div>
  `,
})
export class CatalogueGroupPage {
  private readonly cart = inject(Cart);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly sanitizer = inject(DomSanitizer);
  /** Which catalogue, and the slug of the group to show. The route sets both. */
  readonly page = input.required<CataloguePage>();
  readonly group = input.required<string>();
  protected readonly catalogue = computed(() => CATALOGUES[this.page()]);
  protected readonly index = computed(() =>
    this.catalogue().groups.findIndex((g) => g.slug === this.group()),
  );
  protected readonly open = computed(() => this.catalogue().groups[this.index()]);
  protected readonly previous = computed(() => this.catalogue().groups[this.index() - 1]);
  protected readonly next = computed(() => this.catalogue().groups[this.index() + 1]);
  // The examples are this repo's own static HTML; nothing from users goes in.
  protected readonly html = Object.fromEntries(
    EXAMPLES.map((e) => [e.id, this.sanitizer.bypassSecurityTrustHtml(e.html)]),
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

  /** A slider's value shows beside its name. */
  protected onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const output = input.closest('[data-demo=slider]')?.querySelector('output');
    if (output) output.textContent = `${input.value}%`;
  }

  /** The arrow keys, Home and End choose another tab. */
  protected onKey(event: KeyboardEvent): void {
    const tab = (event.target as HTMLElement).closest<HTMLElement>('[data-demo=tab]');
    if (!tab) return;
    const tabs = [
      ...(tab.parentElement?.querySelectorAll<HTMLElement>('[role=tab]:not(:disabled)') ?? []),
    ];
    const at = tabs.indexOf(tab);
    const to = {
      ArrowRight: (at + 1) % tabs.length,
      ArrowLeft: (at - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    this.chooseTab(tabs[to]);
    tabs[to].focus();
  }

  /** Shows a tab's panel. Only the chosen tab can be reached with the Tab key. */
  private chooseTab(tab: HTMLElement): void {
    tab.parentElement?.querySelectorAll<HTMLElement>('[role=tab]').forEach((t) => {
      const chosen = t === tab;
      t.setAttribute('aria-selected', String(chosen));
      t.tabIndex = chosen ? 0 : -1;
      const panel = t.getAttribute('aria-controls');
      if (panel)
        this.host.nativeElement.querySelector('#' + panel)?.toggleAttribute('hidden', !chosen);
    });
  }

  /** Wires up the data-demo attributes in the examples. A real site does this in its components. */
  protected onClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    // The links in the examples go nowhere.
    if (target.closest('.example-demo a[href^="#"]')) event.preventDefault();
    const el = target.closest<HTMLElement>('[data-demo], [data-copy]');
    if (!el) return;
    const copy = el.dataset['copy'];
    if (copy) {
      const example = EXAMPLES.find((e) => e.id === copy);
      const source = example?.code ?? example?.html ?? '';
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
      case 'side-nav': {
        const link = target.closest('a[href]');
        if (!link) return;
        el.querySelector('[aria-current]')?.removeAttribute('aria-current');
        link.setAttribute('aria-current', 'page');
        break;
      }
      case 'single':
        el.parentElement
          ?.querySelectorAll('[aria-pressed]')
          .forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
        break;
      case 'tab':
        this.chooseTab(el);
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
        const value = Math.min(9, Math.max(1, Number(input.value) + step));
        input.value = String(value);
        const [less, more] = el.querySelectorAll('button');
        less.setAttribute('aria-disabled', String(value === 1));
        more.setAttribute('aria-disabled', String(value === 9));
        break;
      }
    }
  }
}
