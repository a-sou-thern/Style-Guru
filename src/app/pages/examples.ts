import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PRODUCTS } from '../data/products';
import { ChartDemo } from '../shared/chart-demo';
import { ProductArt } from '../shared/product-art';

/** Whole pages built from the kit. */
@Component({
  selector: 'sg-examples',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartDemo, ProductArt, RouterLink],
  template: `
    <div class="container section">
      <div class="split split-aside">
        <nav class="side-nav sticky toc" aria-label="Examples">
          <ul class="side-nav-list" role="list">
            <li>
              <a class="side-nav-link" routerLink="/examples" aria-current="page">Overview</a>
            </li>
            <li><a class="side-nav-link" routerLink="/dashboard">Dashboard</a></li>
            <li><a class="side-nav-link" routerLink="/report">Report</a></li>
            <li><a class="side-nav-link" routerLink="/shop">Online shop</a></li>
          </ul>
        </nav>
        <div class="stack-loose stack">
          <header class="stack">
            <h1>Examples</h1>
            <p class="lead">Whole pages built from the same parts.</p>
          </header>
          <section class="stack-loose stack" aria-labelledby="example-1">
            <header class="section-header">
              <span class="section-marker" aria-hidden="true">1</span>
              <div class="section-header-text">
                <h2 class="section-title" id="example-1">
                  <a class="plain-link" routerLink="/dashboard">Dashboard</a>
                </h2>
                <p class="section-subtitle">Figures and charts for a period you choose.</p>
              </div>
            </header>
            <div class="preview-card">
              <div class="preview preview-wide" inert aria-hidden="true">
                <div class="preview-inner"><sg-chart-demo name="line" /></div>
              </div>
              <a routerLink="/dashboard">Open the dashboard</a>
            </div>
          </section>
          <section class="stack-loose stack" aria-labelledby="example-2">
            <header class="section-header">
              <span class="section-marker" aria-hidden="true">2</span>
              <div class="section-header-text">
                <h2 class="section-title" id="example-2">
                  <a class="plain-link" routerLink="/report">Report</a>
                </h2>
                <p class="section-subtitle">The same parts, set out to print on A4.</p>
              </div>
            </header>
            <div class="preview-card">
              <div class="preview preview-wide" inert aria-hidden="true">
                <div class="preview-inner"><sg-chart-demo name="data-table" /></div>
              </div>
              <a routerLink="/report">Open the report</a>
            </div>
          </section>
          <section class="stack-loose stack" aria-labelledby="example-3">
            <header class="section-header">
              <span class="section-marker" aria-hidden="true">3</span>
              <div class="section-header-text">
                <h2 class="section-title" id="example-3">
                  <a class="plain-link" routerLink="/shop">Online shop</a>
                </h2>
                <p class="section-subtitle">From the home page to the checkout.</p>
              </div>
            </header>
            <div class="preview-card">
              <div class="preview preview-wide" inert aria-hidden="true">
                <sg-product-art [kind]="product.art" [tint]="product.finishes[0].hex" />
              </div>
              <a routerLink="/shop">Open the online shop</a>
            </div>
          </section>
        </div>
      </div>
    </div>
  `,
})
export class ExamplesPage {
  protected readonly product = PRODUCTS[1];
}
