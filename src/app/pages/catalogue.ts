import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { CATALOGUES, type CataloguePage } from '../data/catalogue';
import { EXAMPLES } from '../data/examples';
import { CatalogueNav } from '../layout/catalogue-nav';
import { ChartDemo } from '../shared/chart-demo';

/** The gallery that opens Interface, Content, Shop and Charts: a small live preview of every example. */
@Component({
  selector: 'sg-catalogue',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CatalogueNav, ChartDemo, RouterLink],
  template: `
    <div class="container section">
      <div class="split split-aside">
        <sg-catalogue-nav [page]="page()" />
        <div class="stack-loose stack">
          <header class="stack">
            <h1>{{ catalogue().title }}</h1>
            <p class="lead">{{ catalogue().lead }}</p>
          </header>
          @for (g of catalogue().groups; track g.slug) {
            <section class="stack-loose stack" [attr.aria-labelledby]="'group-' + g.slug">
              <header class="section-header">
                <span class="section-marker" aria-hidden="true">{{ $index + 1 }}</span>
                <div class="section-header-text">
                  <h2 class="section-title" [id]="'group-' + g.slug">
                    <a class="plain-link" [routerLink]="['/', page(), g.slug]">{{ g.name }}</a>
                  </h2>
                  <p class="section-subtitle">{{ g.note }}</p>
                </div>
              </header>
              <ul class="previews" role="list">
                @for (e of g.items; track e.id) {
                  <li class="preview-card">
                    <!-- A picture of the example: nothing in it can be pressed or read out. -->
                    <div class="preview" inert aria-hidden="true">
                      @if (e.demo) {
                        <div class="preview-inner"><sg-chart-demo [name]="e.demo" /></div>
                      } @else {
                        <div class="preview-inner" [innerHTML]="html[e.id]"></div>
                      }
                    </div>
                    <a [routerLink]="['/', page(), g.slug]" [fragment]="e.id">{{ e.name }}</a>
                  </li>
                }
              </ul>
            </section>
          }
        </div>
      </div>
    </div>
  `,
})
export class CataloguePageView {
  /** Which catalogue to show. The route sets it. */
  readonly page = input.required<CataloguePage>();
  protected readonly catalogue = computed(() => CATALOGUES[this.page()]);
  private readonly sanitizer = inject(DomSanitizer);
  // The examples are this repo's own static HTML; nothing from users goes in.
  protected readonly html = Object.fromEntries(
    EXAMPLES.map((e) => [e.id, this.sanitizer.bypassSecurityTrustHtml(e.html)]),
  );
}
