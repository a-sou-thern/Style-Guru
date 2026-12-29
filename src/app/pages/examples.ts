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
    <div class="container section stack-loose stack">
      <header class="stack">
        <h1>Examples</h1>
        <p class="lead">Whole pages built from the same parts.</p>
      </header>
      <ul class="previews previews-l" role="list">
        <li class="preview-card">
          <div class="preview" inert aria-hidden="true">
            <div class="preview-inner"><sg-chart-demo name="line" /></div>
          </div>
          <a routerLink="/dashboard">Dashboard</a>
          <p class="muted small">Figures and charts for a period you choose.</p>
        </li>
        <li class="preview-card">
          <div class="preview" inert aria-hidden="true">
            <div class="preview-inner"><sg-chart-demo name="data-table" /></div>
          </div>
          <a routerLink="/report">Report</a>
          <p class="muted small">The same parts, set out to print on A4.</p>
        </li>
        <li class="preview-card">
          <div class="preview" inert aria-hidden="true">
            <sg-product-art [kind]="product.art" [tint]="product.finishes[0].hex" />
          </div>
          <a routerLink="/shop">Online shop</a>
          <p class="muted small">From the home page to the checkout.</p>
        </li>
      </ul>
    </div>
  `,
})
export class ExamplesPage {
  protected readonly product = PRODUCTS[1];
}
