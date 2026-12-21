import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { type Product, money } from '../data/products';
import { Cart } from '../shared/cart';
import { Icon } from '../shared/icon';
import { ProductArt } from '../shared/product-art';

@Component({
  selector: 'sg-product-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, ProductArt],
  host: { style: 'display: contents' },
  template: `
    @let p = product();
    <article class="product-card">
      <div class="product-card-media">
        <sg-product-art [kind]="p.art" [tint]="p.finishes[0].hex" />
        @if (p.badge) {
          <span
            class="badge"
            [class.badge-sale]="p.badge === 'Sale'"
            [class.badge-new]="p.badge === 'New'"
          >
            {{ p.badge === 'Sale' && p.was ? '−' + off(p) + '%' : p.badge }}
          </span>
        }
        <button
          class="icon-button product-card-save"
          type="button"
          [attr.aria-label]="'Save ' + p.name"
          [attr.aria-pressed]="saved()"
          (click)="saved.set(!saved())"
        >
          <sg-icon name="heart" />
        </button>
        @if (p.stock > 0) {
          <button
            class="icon-button icon-button-filled icon-button-expand keep-compact product-card-add"
            type="button"
            (click)="cart.add(p)"
          >
            <sg-icon name="plus" /><span class="icon-button-label">Add to bag</span>
          </button>
        }
      </div>
      <div class="product-card-body">
        <h3 class="product-card-title">
          <a [routerLink]="['/shop/products', p.id]">{{ p.name }}</a>
        </h3>
        <p class="sr-only">{{ p.finishes.length }} finishes</p>
        <div class="swatches swatches-s" aria-hidden="true">
          @for (f of p.finishes; track f.name) {
            <span class="swatch" [style.--swatch]="f.hex"></span>
          }
        </div>
        <p class="price">
          <span class="price-now" [class.price-sale]="p.was">{{ money(p.price) }}</span>
          @if (p.was) {
            <s class="price-was">{{ money(p.was) }}</s>
          }
        </p>
      </div>
    </article>
  `,
})
export class ProductCard {
  readonly product = input.required<Product>();
  protected readonly cart = inject(Cart);
  protected readonly saved = signal(false);
  protected readonly money = money;
  protected off(p: Product): number {
    return Math.round((1 - p.price / (p.was ?? p.price)) * 100);
  }
}
