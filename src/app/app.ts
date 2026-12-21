import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteHeader } from './layout/site-header';
import { SiteFooter } from './layout/site-footer';
import { ThemeBar } from './layout/theme-bar';
import { Cart } from './shared/cart';
import { Theme } from './shared/theme';
import { Icon } from './shared/icon';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, SiteHeader, SiteFooter, ThemeBar, Icon],
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <sg-site-header />
    <sg-theme-bar />
    <main id="main"><router-outlet /></main>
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
}
