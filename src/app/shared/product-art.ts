import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { ArtKind } from '../data/products';

/**
 * Flat drawings that stand in for product photography. They're drawn with the theme's tokens, so
 * they follow the theme and dark mode, and the product's finish colour fills the body (--tint).
 * A real shop uses photographs in the same places (.product-card-media, .gallery-main and so on).
 */
@Component({
  selector: 'sg-product-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.--tint]': 'tint()',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label()',
    '[attr.aria-hidden]': 'label() ? null : "true"',
  },
  styles: `
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }
    svg {
      width: 100%;
      height: 100%;
    }
    .floor {
      fill: var(--color-line);
      opacity: 0.6;
    }
    .body {
      fill: var(--tint, var(--color-surface));
      stroke: var(--color-text);
      stroke-width: 2;
      transition: fill var(--duration-slow) var(--ease);
    }
    .ink {
      fill: var(--color-text);
    }
    .line {
      fill: none;
      stroke: var(--color-text);
      stroke-width: 2;
      stroke-linecap: round;
    }
    .thick {
      stroke-width: 10;
    }
    .accent {
      fill: var(--color-accent);
    }
    .accent-line {
      fill: none;
      stroke: var(--color-accent);
      stroke-width: 2;
      stroke-linecap: round;
    }
    .soft {
      fill: var(--color-surface);
      opacity: 0.5;
    }
  `,
  template: `
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      @switch (kind()) {
        @case ('radio') {
          <ellipse class="floor" cx="200" cy="352" rx="150" ry="10" />
          <path class="line" d="M120 175 L150 120 H250 L280 175" />
          <rect class="body" x="70" y="170" width="260" height="175" rx="18" />
          @for (y of [205, 225, 245, 265, 285, 305]; track y) {
            @for (x of [110, 130, 150, 170, 190]; track x) {
              <circle class="ink" [attr.cx]="x" [attr.cy]="y" r="4" />
            }
          }
          <circle class="line" cx="270" cy="235" r="32" />
          <path class="line" d="M270 235 L270 210" />
          <circle class="accent" cx="270" cy="305" r="9" />
        }
        @case ('speaker') {
          <ellipse class="floor" cx="200" cy="432" rx="90" ry="10" />
          <rect class="body" x="140" y="70" width="120" height="340" rx="60" />
          @for (y of [140, 165, 190, 215, 240, 265, 290, 315]; track y) {
            <path class="line" [attr.d]="'M155 ' + y + ' H245'" opacity="0.35" />
          }
          <rect class="ink" x="140" y="400" width="120" height="24" rx="4" />
          <circle class="accent" cx="200" cy="370" r="5" />
        }
        @case ('lamp') {
          <ellipse class="floor" cx="200" cy="432" rx="100" ry="10" />
          <rect class="ink" x="130" y="410" width="120" height="16" rx="3" />
          <path class="line thick" d="M190 410 L150 270 L245 165" />
          <circle class="accent" cx="150" cy="270" r="9" />
          <path class="body" d="M215 120 L300 155 L275 215 L200 175 Z" />
          <path class="soft" d="M275 215 L320 420 L170 420 L200 175 Z" />
        }
        @case ('kettle') {
          <ellipse class="floor" cx="200" cy="402" rx="130" ry="10" />
          <path class="line thick" d="M110 230 C60 200 60 160 70 140" />
          <path class="body" d="M125 395 L145 200 Q200 180 255 200 L275 395 Z" />
          <path class="line thick" d="M255 220 C330 220 330 360 268 360" />
          <rect class="ink" x="170" y="180" width="60" height="12" rx="4" />
          <circle class="accent" cx="200" cy="172" r="9" />
        }
        @case ('clock') {
          <circle class="body" cx="200" cy="240" r="140" />
          @for (a of [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]; track a) {
            <path
              class="line thick"
              d="M200 115 V135"
              [attr.transform]="'rotate(' + a + ' 200 240)'"
            />
          }
          <path class="line thick" d="M200 240 L200 160" transform="rotate(-40 200 240)" />
          <path class="line thick" d="M200 240 L200 135" transform="rotate(60 200 240)" />
          <path class="accent-line" d="M200 260 L200 120" transform="rotate(150 200 240)" />
          <circle class="accent" cx="200" cy="240" r="8" />
        }
        @case ('chair') {
          <ellipse class="floor" cx="200" cy="432" rx="150" ry="12" />
          <path class="line thick" d="M110 425 L140 300 M290 425 L260 300 M160 300 L130 160" />
          <path
            class="body"
            d="M95 290 H305 Q315 290 312 305 L305 320 H95 L88 305 Q85 290 95 290 Z"
          />
          <path class="body" d="M120 150 Q200 120 260 150 L250 250 Q190 235 135 250 Z" />
          <circle class="accent" cx="200" cy="310" r="5" />
        }
        @case ('headphones') {
          <ellipse class="floor" cx="200" cy="412" rx="140" ry="10" />
          <path class="line thick" d="M105 300 V230 A95 95 0 0 1 295 230 V300" />
          <rect class="body" x="78" y="270" width="64" height="120" rx="24" />
          <rect class="body" x="258" y="270" width="64" height="120" rx="24" />
          <circle class="accent" cx="290" cy="365" r="5" />
        }
        @case ('shirt') {
          <path
            class="body"
            d="M160 90 L200 110 L240 90 L320 125 L345 240 L300 250 L295 200 L295 420 H105 L105 200 L100 250 L55 240 L80 125 Z"
          />
          <path class="line" d="M160 90 L200 150 L240 90 M200 150 V420" />
          @for (y of [190, 240, 290, 340, 390]; track y) {
            <circle class="ink" cx="212" [attr.cy]="y" r="4" />
          }
          <rect class="line" x="230" y="180" width="40" height="44" rx="2" />
        }
      }
    </svg>
  `,
})
export class ProductArt {
  readonly kind = input.required<ArtKind>();
  readonly tint = input<string>();
  readonly label = input<string | null>(null);
}
