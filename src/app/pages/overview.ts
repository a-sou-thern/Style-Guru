import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { THEMES, Theme } from '../shared/theme';
import { Icon } from '../shared/icon';
import { ProductArt } from '../shared/product-art';
import { PRODUCTS, money } from '../data/products';

@Component({
  selector: 'sg-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, ProductArt],
  template: `
    <section class="hero container">
      <div class="hero-text">
        <p class="label muted">Style-Guru 0.1</p>
        <h1 class="display">One system. Four characters.</h1>
        <p class="lead">
          Tokens, themes and components for shop websites. Every page here is built from the same
          parts. Change the theme and the whole site changes with it.
        </p>
        <div class="button-row">
          <a class="button button-accent" routerLink="/interface">
            See the interface parts <sg-icon name="arrow-right" extra="icon-trail" />
          </a>
          <a class="button button-outline" routerLink="/shop">Open the example shop</a>
        </div>
      </div>
      <div class="hero-media">
        <sg-product-art [kind]="hero.art" [tint]="hero.finishes[0].hex" [label]="hero.name" />
      </div>
    </section>

    <section class="section container">
      <div class="section-header-text overview-head">
        <h2 class="section-title">Side by side</h2>
        <p class="section-subtitle">The same markup, in each theme.</p>
      </div>
      <div class="compare">
        @for (t of themes; track t.id) {
          <div class="compare-frame" [attr.data-theme]="t.id" [attr.data-mode]="theme.mode()">
            <div class="stack">
              <p class="label muted">{{ t.name }}</p>
              <p class="title">{{ t.note }}</p>
            </div>
            <article class="product-card">
              <div class="product-card-media">
                <sg-product-art [kind]="sample.art" [tint]="sample.finishes[0].hex" />
                <span class="badge badge-sale">Sale</span>
              </div>
              <div class="product-card-body">
                <h3 class="product-card-title">{{ sample.name }}</h3>
                <p class="price">
                  <span class="price-now price-sale">{{ money(sample.price) }}</span>
                  <s class="price-was">{{ money(sample.was ?? 0) }}</s>
                </p>
              </div>
            </article>
            <div class="button-row">
              <button class="button button-accent" type="button">
                <sg-icon name="bag" /> Add to bag
              </button>
              <button class="button button-outline" type="button">Details</button>
            </div>
          </div>
        }
      </div>
    </section>

    <section class="section container">
      <ul class="features" role="list">
        <li>
          <sg-icon name="grid" />
          <b>86 tokens</b>
          <span class="muted small"
            >Colour, spacing, type, shape and motion. One list for every theme.</span
          >
        </li>
        <li>
          <sg-icon name="tag" />
          <b>64 components, 70 icons</b>
          <span class="muted small"
            >Plain CSS classes, and Angular charts, for any Angular site.</span
          >
        </li>
        <li>
          <sg-icon name="check" />
          <b>Checked on every build</b>
          <span class="muted small"
            >A lint stops any colour, size or speed outside the tokens.</span
          >
        </li>
        <li>
          <sg-icon name="sun" />
          <b>Light and dark</b>
          <span class="muted small">Each theme has both, with readable contrast in each.</span>
        </li>
      </ul>
    </section>
  `,
})
export class OverviewPage {
  protected readonly theme = inject(Theme);
  protected readonly themes = THEMES;
  protected readonly hero = PRODUCTS[1];
  protected readonly sample = PRODUCTS[4];
  protected readonly money = money;
}
