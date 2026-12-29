import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Location } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { Cart } from '../shared/cart';
import { Icon } from '../shared/icon';
import { ProductArt } from '../shared/product-art';
import { ThemePicker } from './theme-picker';
import { money } from '../data/products';

@Component({
  selector: 'sg-site-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, ProductArt, RouterLink, ThemePicker],
  template: `
    @if (inShop()) {
      <div class="promo-bar">
        <p>Free delivery on orders over {{ money(cart.freeDeliveryFrom) }}</p>
      </div>
    }
    <header class="site-header" [class.is-scrolled]="scrolled()">
      <div class="site-header-inner container">
        <button
          class="icon-button nav-toggle"
          aria-label="Menu"
          aria-haspopup="dialog"
          (click)="menu.showModal()"
        >
          <sg-icon name="menu" />
        </button>
        <a class="brand" routerLink="/">Style-Guru</a>
        <nav class="nav" aria-label="Main">
          @for (link of links; track link.path) {
            <a
              class="nav-link"
              [routerLink]="link.path"
              [attr.aria-current]="isIn(link.under) ? 'page' : null"
              >{{ link.label }}</a
            >
          }
        </nav>
        <div class="site-header-actions">
          <sg-theme-picker />
          @if (inShop()) {
            <a class="icon-button icon-button-expand keep-compact" routerLink="/shop/products">
              <sg-icon name="search" /><span class="icon-button-label">Search</span>
            </a>
            <a class="icon-button icon-button-expand keep-compact" routerLink="/shop/products">
              <sg-icon name="heart" /><span class="icon-button-label">Saved</span>
            </a>
            <button
              class="icon-button icon-button-expand keep-compact"
              aria-haspopup="dialog"
              (click)="cart.drawerOpen.set(true)"
            >
              <sg-icon name="bag" /><span class="icon-button-label">Bag</span>
              @if (cart.count()) {
                <span class="count" aria-hidden="true">{{ cart.count() }}</span>
                <span class="sr-only">, {{ cart.count() }} items</span>
              }
            </button>
          }
        </div>
      </div>
    </header>

    <dialog #menu class="drawer drawer-left" aria-label="Menu">
      <div class="drawer-head">
        <span class="brand">Style-Guru</span>
        <button class="icon-button" aria-label="Close menu" (click)="menu.close()">
          <sg-icon name="close" />
        </button>
      </div>
      <nav class="drawer-body stack" aria-label="Main">
        <span></span>
        @for (link of links; track link.path) {
          <a class="nav-link" [routerLink]="link.path" (click)="menu.close()">{{ link.label }}</a>
        }
      </nav>
      <div class="drawer-foot"><sg-theme-picker /></div>
    </dialog>

    <dialog #bag class="drawer" aria-labelledby="bag-title" (close)="cart.drawerOpen.set(false)">
      <div class="drawer-head">
        <h2 id="bag-title" class="label">Bag ({{ cart.count() }})</h2>
        <button class="icon-button" aria-label="Close bag" (click)="bag.close()">
          <sg-icon name="close" />
        </button>
      </div>
      <div class="drawer-body">
        @if (cart.lines().length) {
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
                <button
                  class="icon-button"
                  [attr.aria-label]="'Remove ' + line.product.name"
                  (click)="cart.remove(line)"
                >
                  <sg-icon name="trash" />
                </button>
              </li>
            }
          </ul>
        } @else {
          <div class="empty">
            <sg-icon name="bag" />
            <p class="title">Your bag is empty</p>
            <a class="button" routerLink="/shop/products" (click)="bag.close()">Browse the shop</a>
          </div>
        }
      </div>
      @if (cart.lines().length) {
        <div class="drawer-foot stack">
          <dl class="summary">
            <div class="summary-total">
              <dt>Subtotal</dt>
              <dd>{{ money(cart.subtotal()) }}</dd>
            </div>
          </dl>
          <a
            class="button button-accent button-l button-block"
            routerLink="/shop/checkout"
            (click)="bag.close()"
          >
            Checkout <sg-icon name="arrow-right" extra="icon-trail" />
          </a>
          <a class="button button-outline button-block" routerLink="/shop/bag" (click)="bag.close()"
            >View bag</a
          >
        </div>
      }
    </dialog>
  `,
})
export class SiteHeader {
  protected readonly cart = inject(Cart);
  protected readonly money = money;
  protected readonly scrolled = signal(false);
  private readonly bag = viewChild.required<ElementRef<HTMLDialogElement>>('bag');
  /** The address without its query, from the first draw on. */
  private readonly path = toSignal(
    inject(Router).events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects.split(/[?#]/)[0]),
    ),
    { initialValue: inject(Location).path().split('?')[0] },
  );
  /** The shop's own furniture (delivery line, search, saved, bag) shows only in the shop. */
  protected readonly inShop = computed(() => this.isIn(['/shop']));
  /** Each link, and the addresses it is the current one for. */
  protected readonly links = [
    { path: '/foundations', label: 'Foundations', under: ['/foundations'] },
    { path: '/components', label: 'Components', under: ['/components'] },
    { path: '/shop-components', label: 'Shop', under: ['/shop-components'] },
    { path: '/content', label: 'Content', under: ['/content'] },
    { path: '/charts', label: 'Charts', under: ['/charts'] },
    {
      path: '/examples',
      label: 'Examples',
      under: ['/examples', '/dashboard', '/report', '/shop'],
    },
  ];

  constructor() {
    effect(() => {
      const dialog = this.bag().nativeElement;
      if (this.cart.drawerOpen() && !dialog.open) dialog.showModal();
      if (!this.cart.drawerOpen() && dialog.open) dialog.close();
    });
  }

  protected isIn(under: string[]): boolean {
    return under.some((p) => this.path() === p || this.path().startsWith(p + '/'));
  }

  @HostListener('window:scroll')
  protected onScroll(): void {
    this.scrolled.set(window.scrollY > 8);
  }
}
