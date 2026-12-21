import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { PRODUCTS, findProduct, money } from '../data/products';
import { Cart } from '../shared/cart';
import { Icon } from '../shared/icon';
import { ProductArt } from '../shared/product-art';
import { ProductCard } from './product-card';

@Component({
  selector: 'sg-product-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, ProductArt, ProductCard],
  template: `
    @if (product(); as p) {
      <div class="container section stack-loose stack">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <ol>
            <li><a routerLink="/shop">Shop</a></li>
            <li>
              <a routerLink="/shop/products">{{ p.category }}</a>
            </li>
            <li>
              <a aria-current="page">{{ p.name }}</a>
            </li>
          </ol>
        </nav>

        <div class="split split-reverse">
          <div class="gallery">
            <div class="gallery-main">
              @switch (view()) {
                @case (0) {
                  <sg-product-art
                    [kind]="p.art"
                    [tint]="finish().hex"
                    [label]="p.name + ' in ' + finish().name"
                  />
                }
                @default {
                  <sg-product-art
                    [kind]="p.art"
                    [tint]="p.finishes[view() % p.finishes.length].hex"
                    [label]="p.name"
                  />
                }
              }
            </div>
            <div class="gallery-thumbs">
              @for (n of [0, 1, 2, 3]; track n) {
                <button
                  class="gallery-thumb"
                  type="button"
                  [attr.aria-current]="view() === n"
                  [attr.aria-label]="'Picture ' + (n + 1)"
                  (click)="view.set(n)"
                >
                  <sg-product-art
                    [kind]="p.art"
                    [tint]="n === 0 ? finish().hex : p.finishes[n % p.finishes.length].hex"
                  />
                </button>
              }
            </div>
          </div>

          <div class="sticky stack-loose stack">
            <div class="stack">
              @if (p.badge) {
                <div>
                  <span
                    class="badge"
                    [class.badge-sale]="p.badge === 'Sale'"
                    [class.badge-new]="p.badge === 'New'"
                    >{{ p.badge }}</span
                  >
                </div>
              }
              <h1>{{ p.name }}</h1>
              <p class="rating">
                <span
                  class="stars"
                  role="img"
                  [attr.aria-label]="p.rating + ' out of 5 stars'"
                  [style.--rating]="p.rating"
                ></span>
                <span class="muted small">{{ p.rating }} ({{ p.reviews }} reviews)</span>
              </p>
              <p class="price price-l">
                <span class="price-now" [class.price-sale]="p.was">{{ money(p.price) }}</span>
                @if (p.was) {
                  <s class="price-was">{{ money(p.was) }}</s>
                }
              </p>
              <p class="muted">{{ p.summary }}</p>
            </div>

            <div class="stack-tight stack">
              <p class="label">
                Finish: <span class="muted">{{ finish().name }}</span>
              </p>
              <div class="swatches" role="radiogroup" aria-label="Finish">
                @for (f of p.finishes; track f.name) {
                  <button
                    class="swatch"
                    type="button"
                    role="radio"
                    [attr.aria-checked]="finish() === f"
                    [attr.aria-label]="f.name"
                    [style.--swatch]="f.hex"
                    (click)="finish.set(f)"
                  ></button>
                }
              </div>
            </div>

            @if (p.sizes) {
              <div class="stack-tight stack">
                <p class="label">Size</p>
                <div class="sizes" role="radiogroup" aria-label="Size">
                  @for (s of p.sizes; track s.label) {
                    <button
                      class="size"
                      type="button"
                      role="radio"
                      [attr.aria-checked]="size() === s.label"
                      [attr.aria-disabled]="!s.available"
                      (click)="s.available && size.set(s.label)"
                    >
                      {{ s.label }}
                    </button>
                  }
                </div>
              </div>
            }

            <div class="stack">
              @if (p.stock === 0) {
                <p class="stock stock-out"><span class="dot"></span>Out of stock</p>
                <button
                  class="button button-outline button-l button-block"
                  type="button"
                  (click)="cart.toast('We will email you when it is back')"
                >
                  <sg-icon name="mail" /> Email me when it's back
                </button>
              } @else {
                @if (p.stock < 5) {
                  <p class="stock stock-low"><span class="dot"></span>Only {{ p.stock }} left</p>
                } @else {
                  <p class="stock stock-in">
                    <span class="dot"></span>In stock, ships in 2 to 3 days
                  </p>
                }
                <div class="cluster" style="flex-wrap: nowrap">
                  <button
                    class="button button-accent button-l button-block"
                    type="button"
                    [attr.aria-disabled]="needsSize()"
                    (click)="add()"
                  >
                    <sg-icon name="bag" /> {{ needsSize() ? 'Choose a size' : 'Add to bag' }}
                  </button>
                  <button
                    class="icon-button icon-button-expand"
                    type="button"
                    [attr.aria-pressed]="saved()"
                    (click)="saved.set(!saved())"
                  >
                    <sg-icon name="heart" /><span class="icon-button-label">Save</span>
                  </button>
                </div>
              }
            </div>

            <div class="accordion">
              <details open>
                <summary>Details</summary>
                <div class="accordion-body">
                  <ul>
                    @for (d of p.details; track d) {
                      <li>{{ d }}</li>
                    }
                  </ul>
                </div>
              </details>
              <details>
                <summary>Delivery and returns</summary>
                <div class="accordion-body">
                  <p>
                    Free delivery on orders over £250, otherwise £6. Return it within 30 days for a
                    full refund.
                  </p>
                </div>
              </details>
            </div>
          </div>
        </div>

        <section class="section">
          <div class="section-head"><h2>You might also like</h2></div>
          <div class="grid">
            @for (r of related(); track r.id) {
              <sg-product-card [product]="r" />
            }
          </div>
        </section>
      </div>
    } @else {
      <div class="container section">
        <div class="empty">
          <sg-icon name="search" />
          <h1 class="title">We can't find that product</h1>
          <a class="button" routerLink="/shop/products">See all products</a>
        </div>
      </div>
    }
  `,
})
export class ProductDetailPage {
  readonly id = input.required<string>();
  protected readonly cart = inject(Cart);
  protected readonly money = money;
  protected readonly product = computed(() => findProduct(this.id()));
  protected readonly finish = linkedSignal(
    () => this.product()?.finishes[0] ?? { name: '', hex: '' },
  );
  protected readonly size = linkedSignal<string | null>(() => (this.product() ? null : null));
  protected readonly view = linkedSignal(() => (this.product() ? 0 : 0));
  protected readonly saved = signal(false);
  protected readonly needsSize = computed(() => !!this.product()?.sizes && !this.size());
  protected readonly related = computed(() =>
    PRODUCTS.filter((p) => p.id !== this.id() && p.category === this.product()?.category)
      .concat(PRODUCTS.filter((p) => p.id !== this.id()))
      .filter((p, i, all) => all.indexOf(p) === i)
      .slice(0, 4),
  );

  protected add(): void {
    const p = this.product();
    if (!p || this.needsSize()) return;
    this.cart.add(p, this.finish(), this.size() ?? undefined);
  }
}
