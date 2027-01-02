import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { money } from '../data/products';
import { Cart } from '../shared/cart';
import { Icon } from '../shared/icon';
import { ProductArt } from '../shared/product-art';

/** A checkout layout to show the form components. It takes no payment and sends nothing. */
@Component({
  selector: 'sg-checkout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, ProductArt],
  template: `
    <div class="container section stack-loose stack">
      <div class="stack">
        <h1>Checkout</h1>
        <ol class="steps">
          <li class="is-done">Bag</li>
          <li [attr.aria-current]="step() === 1 ? 'step' : null" [class.is-done]="step() > 1">
            Delivery
          </li>
          <li [attr.aria-current]="step() === 2 ? 'step' : null" [class.is-done]="step() > 2">
            Payment
          </li>
          <li [attr.aria-current]="step() === 3 ? 'step' : null">Done</li>
        </ol>
      </div>

      <div class="split split-reverse">
        @switch (step()) {
          @case (1) {
            <form class="stack-loose stack" (submit)="$event.preventDefault(); step.set(2)">
              <div class="alert alert-info" role="note">
                <sg-icon name="info" />
                <p>This is a demo. Nothing is sent or charged.</p>
              </div>
              <fieldset class="stack field-group">
                <legend class="label">Contact</legend>
                <div class="field">
                  <label class="label" for="co-email">Email</label>
                  <input class="input" id="co-email" type="email" autocomplete="email" />
                </div>
              </fieldset>
              <fieldset class="stack field-group">
                <legend class="label">Address</legend>
                <div class="grid">
                  <div class="field">
                    <label class="label" for="co-first">First name</label
                    ><input class="input" id="co-first" autocomplete="given-name" />
                  </div>
                  <div class="field">
                    <label class="label" for="co-last">Last name</label
                    ><input class="input" id="co-last" autocomplete="family-name" />
                  </div>
                </div>
                <div class="field">
                  <label class="label" for="co-line1">Address</label
                  ><input class="input" id="co-line1" autocomplete="address-line1" />
                </div>
                <div class="grid">
                  <div class="field">
                    <label class="label" for="co-town">Town</label
                    ><input class="input" id="co-town" autocomplete="address-level2" />
                  </div>
                  <div class="field">
                    <label class="label" for="co-post">Postcode</label>
                    <input class="input" id="co-post" autocomplete="postal-code" />
                  </div>
                </div>
              </fieldset>
              <fieldset class="stack-tight stack field-group">
                <legend class="label">Delivery</legend>
                <label class="option">
                  <input type="radio" name="co-delivery" checked />
                  <span class="option-body"
                    ><b>Standard</b><span class="muted small">3 to 5 working days</span></span
                  >
                  <span class="price">{{ cart.delivery() ? money(cart.delivery()) : 'Free' }}</span>
                </label>
                <label class="option">
                  <input type="radio" name="co-delivery" />
                  <span class="option-body"
                    ><b>Next day</b><span class="muted small">Order by 8pm</span></span
                  >
                  <span class="price">{{ money(9) }}</span>
                </label>
              </fieldset>
              <label class="switch"
                ><input type="checkbox" role="switch" /> Gift wrap and a note</label
              >
              <div class="button-row">
                <button class="button button-accent button-l" type="submit">
                  Continue to payment <sg-icon name="arrow-right" extra="icon-trail" />
                </button>
                <a class="button button-ghost button-l" routerLink="/shop/bag">Back to bag</a>
              </div>
            </form>
          }
          @case (2) {
            <form class="stack-loose stack" (submit)="$event.preventDefault(); pay()">
              <fieldset class="stack field-group">
                <legend class="label">Payment</legend>
                <div class="field">
                  <label class="label" for="co-card">Card number</label>
                  <input
                    class="input numeric"
                    id="co-card"
                    inputmode="numeric"
                    autocomplete="cc-number"
                    placeholder="1234 1234 1234 1234"
                  />
                </div>
                <div class="grid">
                  <div class="field">
                    <label class="label" for="co-exp">Expiry</label
                    ><input
                      class="input numeric"
                      id="co-exp"
                      autocomplete="cc-exp"
                      placeholder="MM / YY"
                    />
                  </div>
                  <div class="field">
                    <label class="label" for="co-cvc">Security code</label
                    ><input
                      class="input numeric"
                      id="co-cvc"
                      autocomplete="cc-csc"
                      placeholder="123"
                    />
                  </div>
                </div>
              </fieldset>
              <div class="button-row">
                <button
                  class="button button-accent button-l"
                  type="submit"
                  [class.is-loading]="paying()"
                  [attr.aria-busy]="paying()"
                >
                  <sg-icon name="lock" /> Pay {{ money(cart.total()) }}
                </button>
                <button class="button button-ghost button-l" type="button" (click)="step.set(1)">
                  Back
                </button>
              </div>
            </form>
          }
          @default {
            <div class="empty">
              <sg-icon name="check" />
              <p class="title">Thank you</p>
              <p class="muted">That's the end of the demo. Nothing was charged.</p>
              <a class="button" routerLink="/shop">Back to the shop</a>
            </div>
          }
        }

        <aside class="sticky stack panel">
          <h2 class="label">Your order</h2>
          <ul class="cart-lines" role="list">
            @for (line of cart.lines(); track $index) {
              <li class="cart-line">
                <div class="cart-line-media">
                  <sg-product-art [kind]="line.product.art" [tint]="line.finish.hex" />
                </div>
                <div class="cart-line-info">
                  <h3 class="cart-line-title">{{ line.product.name }}</h3>
                  <p class="muted small">
                    {{ line.finish.name }}{{ line.size ? ' · ' + line.size : '' }} · {{ line.qty }}
                  </p>
                </div>
                <p class="price">
                  <span class="price-now">{{ money(line.product.price * line.qty) }}</span>
                </p>
              </li>
            }
          </ul>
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
        </aside>
      </div>
    </div>
  `,
})
export class CheckoutPage {
  protected readonly cart = inject(Cart);
  protected readonly money = money;
  protected readonly step = signal(1);
  protected readonly paying = signal(false);

  protected pay(): void {
    this.paying.set(true);
    setTimeout(() => {
      this.paying.set(false);
      this.step.set(3);
    }, 1400);
  }
}
