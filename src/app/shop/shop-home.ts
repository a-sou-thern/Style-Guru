import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PRODUCTS } from '../data/products';
import { Icon } from '../shared/icon';
import { ProductArt } from '../shared/product-art';
import { ProductCard } from './product-card';

@Component({
  selector: 'sg-shop-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, ProductArt, ProductCard],
  template: `
    <section class="hero container">
      <div class="hero-text">
        <p class="label muted">Winter collection</p>
        <h1 class="display">Quiet things, made well.</h1>
        <p class="lead">
          Radios, lamps and chairs with nothing extra. Built to be used for decades.
        </p>
        <div class="button-row">
          <a class="button button-accent button-l" routerLink="/shop/products">
            Shop the collection <sg-icon name="arrow-right" extra="icon-trail" />
          </a>
        </div>
      </div>
      <div class="hero-media">
        <sg-product-art kind="chair" [tint]="hero.finishes[0].hex" label="Lounge chair in oak" />
      </div>
    </section>

    <section class="container">
      <ul class="features" role="list">
        <li>
          <sg-icon name="truck" /><b>Free delivery</b
          ><span class="muted small">On orders over £250</span>
        </li>
        <li>
          <sg-icon name="return" /><b>30 day returns</b
          ><span class="muted small">Free and easy</span>
        </li>
        <li>
          <sg-icon name="lock" /><b>Secure checkout</b
          ><span class="muted small">Card, Apple Pay, Klarna</span>
        </li>
      </ul>
    </section>

    <section class="section container">
      <div class="section-head">
        <h2>New this month</h2>
        <a class="button button-link" routerLink="/shop/products">
          View all <sg-icon name="arrow-right" extra="icon-trail" />
        </a>
      </div>
      <div class="grid">
        @for (p of featured; track p.id) {
          <sg-product-card [product]="p" />
        }
      </div>
    </section>

    <section class="section container">
      <div class="split split-reverse">
        <div class="hero-media">
          <sg-product-art kind="radio" tint="#e8e6e1" label="Model One radio in ash" />
        </div>
        <div class="stack-loose stack">
          <div class="stack">
            <p class="label muted">The Model One</p>
            <h2>One dial. One switch.</h2>
            <p class="lead">
              Everything a radio needs and nothing it doesn't. Turn the dial to choose, press to
              play.
            </p>
          </div>
          <figure class="review">
            <p class="rating">
              <span
                class="stars"
                role="img"
                aria-label="5 out of 5 stars"
                style="--rating: 5"
              ></span>
            </p>
            <blockquote><p>"The nicest click of any dial I own."</p></blockquote>
            <figcaption class="muted small">Hana, verified buyer</figcaption>
          </figure>
          <div>
            <a class="button" routerLink="/shop/products/model-one-radio">See the Model One</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section container">
      <form class="newsletter" (submit)="$event.preventDefault()">
        <label class="label" for="shop-nl">New things, once a month</label>
        <div class="input-group">
          <input class="input" id="shop-nl" type="email" placeholder="Email" autocomplete="email" />
          <button class="button" type="submit">
            <sg-icon name="arrow-right" /><span class="sr-only">Sign up</span>
          </button>
        </div>
      </form>
    </section>
  `,
})
export class ShopHomePage {
  protected readonly featured = PRODUCTS.slice(0, 4);
  protected readonly hero = PRODUCTS[5];
}
