import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PRODUCTS, type Product } from '../data/products';
import { Icon } from '../shared/icon';
import { ProductCard } from './product-card';

type Sort = 'featured' | 'low' | 'high';

@Component({
  selector: 'sg-product-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, ProductCard, RouterLink],
  template: `
    <div class="container section stack-loose stack">
      <div class="stack">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <ol>
            <li><a routerLink="/shop">Shop</a></li>
            <li><a aria-current="page">All products</a></li>
          </ol>
        </nav>
        <h1>All products</h1>
      </div>

      <div class="cluster cluster-between">
        <div class="chips" role="group" aria-label="Category">
          @for (c of categories; track c) {
            <button
              class="chip"
              type="button"
              [attr.aria-pressed]="category() === c"
              (click)="category.set(c)"
            >
              {{ c }}
            </button>
          }
          <button
            class="chip"
            type="button"
            [attr.aria-pressed]="inStock()"
            (click)="inStock.set(!inStock())"
          >
            In stock
          </button>
        </div>
        <div class="cluster">
          <label class="sr-only" for="sort">Sort by</label>
          <select class="select input-s" id="sort" (change)="sort.set($any($event.target).value)">
            <option value="featured">Featured</option>
            <option value="low">Price, low to high</option>
            <option value="high">Price, high to low</option>
          </select>
        </div>
      </div>

      <p class="muted small" aria-live="polite">{{ shown().length }} products</p>

      @if (shown().length) {
        <div class="grid">
          @for (p of shown(); track p.id) {
            <sg-product-card [product]="p" />
          }
        </div>
      } @else {
        <div class="empty">
          <sg-icon name="filter" />
          <p class="title">Nothing matches</p>
          <button class="button" type="button" (click)="reset()">Clear filters</button>
        </div>
      }

      <nav class="pagination" aria-label="Pages">
        <a class="page-link" routerLink="/shop/products" aria-current="page">1</a>
      </nav>
    </div>
  `,
})
export class ProductListPage {
  protected readonly categories = ['All', 'Audio', 'Home', 'Kitchen', 'Wear'] as const;
  protected readonly category = signal<string>('All');
  protected readonly inStock = signal(false);
  protected readonly sort = signal<Sort>('featured');
  protected readonly shown = computed(() => {
    let list: Product[] = PRODUCTS.filter(
      (p) =>
        (this.category() === 'All' || p.category === this.category()) &&
        (!this.inStock() || p.stock > 0),
    );
    if (this.sort() !== 'featured') {
      list = [...list].sort((a, b) =>
        this.sort() === 'low' ? a.price - b.price : b.price - a.price,
      );
    }
    return list;
  });

  protected reset(): void {
    this.category.set('All');
    this.inStock.set(false);
  }
}
