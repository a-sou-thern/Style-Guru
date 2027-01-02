import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { money } from '../data/products';
import { Cart } from '../shared/cart';
import { Icon } from '../shared/icon';
import { ProductArt } from '../shared/product-art';

@Component({
  selector: 'sg-bag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, ProductArt],
  template: `
    <div class="container section stack-loose stack">
      <div class="stack">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <ol>
            <li><a routerLink="/shop">Shop</a></li>
            <li><a aria-current="page">Bag</a></li>
          </ol>
        </nav>
        <h1>Bag</h1>
      </div>
      @if (cart.lines().length) {
        <div class="split split-reverse">
          <ul class="cart-lines" role="list">
            @for (line of cart.lines(); track $index) {
              <li class="cart-line">
                <div class="cart-line-media">
                  <sg-product-art [kind]="line.product.art" [tint]="line.finish.hex" />
                </div>
                <div class="cart-line-info">
                  <h3 class="cart-line-title">
                    <a [routerLink]="['/shop/products', line.product.id]">{{
                      line.product.name
                    }}</a>
                  </h3>
                  <p class="muted small">
                    {{ line.finish.name }}{{ line.size ? ' · ' + line.size : '' }}
                  </p>
                </div>
                <div class="stepper stepper-s">
                  <button
                    type="button"
                    [attr.aria-label]="'One fewer ' + line.product.name"
                    (click)="cart.setQty(line, line.qty - 1)"
                  >
                    <sg-icon name="minus" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    max="9"
                    [value]="line.qty"
                    [attr.aria-label]="'Quantity of ' + line.product.name"
                    (change)="cart.setQty(line, +$any($event.target).value)"
                  />
                  <button
                    type="button"
                    [attr.aria-label]="'One more ' + line.product.name"
                    [attr.aria-disabled]="line.qty >= 9"
                    (click)="cart.setQty(line, line.qty + 1)"
                  >
                    <sg-icon name="plus" />
                  </button>
                </div>
                <p class="price">
                  <span class="price-now">{{ money(line.product.price * line.qty) }}</span>
                </p>
                <button
                  class="icon-button"
                  type="button"
                  [attr.aria-label]="'Remove ' + line.product.name"
                  (click)="cart.remove(line)"
                >
                  <sg-icon name="trash" />
                </button>
              </li>
            }
          </ul>
          <aside class="sticky stack panel">
            <h2 class="label">Summary</h2>
            @if (toFree() > 0) {
              <div class="stack-tight stack">
                <p class="small">{{ money(toFree()) }} away from free delivery</p>
                <div
                  class="progress"
                  role="progressbar"
                  [attr.aria-valuenow]="progress()"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-label="Free delivery"
                  [style.--value]="progress()"
                ></div>
              </div>
            } @else {
              <div class="alert alert-success" role="status">
                <sg-icon name="truck" />
                <p>Your delivery is free.</p>
              </div>
            }
            <div class="input-group">
              <input class="input" placeholder="Promo code" aria-label="Promo code" />
              <button
                class="button button-outline"
                type="button"
                (click)="cart.toast('That code has expired')"
              >
                Apply
              </button>
            </div>
            <dl class="summary">
              <div>
                <dt>Subtotal</dt>
                <dd>{{ money(cart.subtotal()) }}</dd>
              </div>
              <div>
                <dt>Delivery</dt>
                <dd>{{ cart.delivery() ? money(cart.delivery()) : 'Free' }}</dd>
              </div>
              <div class="summary-total">
                <dt>Total</dt>
                <dd>{{ money(cart.total()) }}</dd>
              </div>
            </dl>
            <a class="button button-accent button-l button-block" routerLink="/shop/checkout">
              Checkout <sg-icon name="arrow-right" extra="icon-trail" />
            </a>
          </aside>
        </div>
      } @else {
        <div class="empty">
          <sg-icon name="bag" />
          <p class="title">Your bag is empty</p>
          <p class="muted">Things you add will show here.</p>
          <a class="button" routerLink="/shop/products">Browse the shop</a>
        </div>
      }
    </div>
  `,
})
export class BagPage {
  protected readonly cart = inject(Cart);
  protected readonly money = money;
  protected readonly toFree = computed(() =>
    Math.max(0, this.cart.freeDeliveryFrom - this.cart.subtotal()),
  );
  protected readonly progress = computed(() =>
    Math.min(100, Math.round((this.cart.subtotal() / this.cart.freeDeliveryFrom) * 100)),
  );
}
