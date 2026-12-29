import { ViewportScroller } from '@angular/common';
import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteHeader } from './layout/site-header';
import { SiteFooter } from './layout/site-footer';
import { Cart } from './shared/cart';
import { Theme } from './shared/theme';
import { Icon } from './shared/icon';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, SiteHeader, SiteFooter, Icon],
  template: `
    <a class="skip-link" href="#main" (click)="skip($event, main)">Skip to content</a>
    <sg-site-header />
    <main #main id="main" tabindex="-1"><router-outlet /></main>
    <sg-site-footer />
    <div class="toasts" aria-live="polite">
      @for (t of cart.toasts(); track t.id) {
        <div class="toast">
          <sg-icon name="check" />
          <p>{{ t.text }}</p>
          <button class="button button-link" (click)="cart.drawerOpen.set(true)">View</button>
        </div>
      }
    </div>
  `,
})
export class App {
  protected readonly cart = inject(Cart);
  // Injected here so the theme is set on <html> before the first page draws.
  protected readonly theme = inject(Theme);

  constructor() {
    // Links to a part of a page stop clear of the header, which stays at the top.
    const doc = inject(DOCUMENT);
    inject(ViewportScroller).setOffset(() => {
      const target = doc.querySelector('.example');
      const margin = target ? parseFloat(getComputedStyle(target).scrollMarginTop) : 0;
      return [0, margin];
    });
  }

  /** The page has a base address, so a plain #main link would leave for the home page. */
  protected skip(event: Event, main: HTMLElement): void {
    event.preventDefault();
    main.focus();
  }
}
