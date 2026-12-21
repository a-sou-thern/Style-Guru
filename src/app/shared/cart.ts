import { Injectable, computed, signal } from '@angular/core';
import { PRODUCTS, type Finish, type Product } from '../data/products';

export interface CartLine {
  product: Product;
  finish: Finish;
  size?: string;
  qty: number;
}

export interface Toast {
  id: number;
  text: string;
}

/** The showcase bag. Lives in memory only: it's a demo, so nothing is saved or sent. */
@Injectable({ providedIn: 'root' })
export class Cart {
  readonly lines = signal<CartLine[]>([
    { product: PRODUCTS[0], finish: PRODUCTS[0].finishes[1], qty: 1 },
    { product: PRODUCTS[7], finish: PRODUCTS[7].finishes[0], size: 'M', qty: 1 },
  ]);
  readonly count = computed(() => this.lines().reduce((n, l) => n + l.qty, 0));
  readonly subtotal = computed(() => this.lines().reduce((n, l) => n + l.qty * l.product.price, 0));
  readonly freeDeliveryFrom = 250;
  readonly delivery = computed(() =>
    this.subtotal() >= this.freeDeliveryFrom || this.subtotal() === 0 ? 0 : 6,
  );
  readonly total = computed(() => this.subtotal() + this.delivery());

  readonly drawerOpen = signal(false);
  readonly toasts = signal<Toast[]>([]);
  private nextToast = 1;

  add(product: Product, finish = product.finishes[0], size?: string): void {
    this.lines.update((lines) => {
      const same = lines.find(
        (l) => l.product.id === product.id && l.finish === finish && l.size === size,
      );
      return same
        ? lines.map((l) => (l === same ? { ...l, qty: l.qty + 1 } : l))
        : [...lines, { product, finish, size, qty: 1 }];
    });
    this.toast(`${product.name} added to your bag`);
  }

  setQty(line: CartLine, qty: number): void {
    if (qty < 1) return this.remove(line);
    this.lines.update((lines) =>
      lines.map((l) => (l === line ? { ...l, qty: Math.min(qty, 9) } : l)),
    );
  }

  remove(line: CartLine): void {
    this.lines.update((lines) => lines.filter((l) => l !== line));
  }

  toast(text: string): void {
    const id = this.nextToast++;
    this.toasts.update((t) => [...t, { id, text }]);
    setTimeout(() => this.toasts.update((t) => t.filter((x) => x.id !== id)), 3200);
  }
}
