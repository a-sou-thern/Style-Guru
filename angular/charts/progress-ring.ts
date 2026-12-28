import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  computed,
  inject,
  input,
} from '@angular/core';
import { formatNumber } from './format';
import type { ChartSize, NumberFormat } from './types';

/**
 * A progress ring: how much of one goal is done.
 * <sg-progress-ring label="Course complete" [value]="18" [max]="24" />
 */
@Component({
  selector: 'sg-progress-ring',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ring', '[class]': "'ring-' + size()" },
  template: `
    <div
      class="ring-dial"
      role="progressbar"
      [attr.aria-label]="label()"
      aria-valuemin="0"
      [attr.aria-valuemax]="max()"
      [attr.aria-valuenow]="clamped()"
      [attr.aria-valuetext]="spoken()"
    >
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <circle class="ring-track" cx="50" cy="50" r="44" />
        @if (percent() > 0) {
          <circle
            class="ring-fill"
            cx="50"
            cy="50"
            r="44"
            pathLength="100"
            [style.stroke-dasharray]="percent() + ' 100'"
          />
        }
        @if (target() !== null) {
          <line
            class="ring-target"
            x1="50"
            x2="50"
            y1="0"
            y2="12"
            [attr.transform]="'rotate(' + targetAngle() + ' 50 50)'"
          />
        }
      </svg>
      <span class="ring-value">{{ text() }}</span>
    </div>
    <div class="ring-text">
      <p class="ring-label">{{ label() }}</p>
      @if (note()) {
        <p class="ring-note">{{ note() }}</p>
      }
    </div>
  `,
})
export class ProgressRing {
  private readonly locale = inject(LOCALE_ID);
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly max = input(100);
  /** Marks a goal on the ring, in the same unit as value. Name it in the note. */
  readonly target = input<number | null>(null);
  readonly note = input('');
  readonly size = input<ChartSize>('m');
  /** Shows the value itself, written this way. Without it the ring shows the percentage. */
  readonly format = input<NumberFormat | null>(null);

  protected readonly clamped = computed(() => Math.max(0, Math.min(this.max(), this.value())));
  protected readonly percent = computed(() =>
    this.max() > 0 ? (this.clamped() / this.max()) * 100 : 0,
  );
  protected readonly targetAngle = computed(() =>
    this.max() > 0 ? Math.max(0, Math.min(1, (this.target() ?? 0) / this.max())) * 360 : 0,
  );
  protected readonly text = computed(() => {
    const format = this.format();
    if (format) return formatNumber(this.value(), format, this.locale);
    const share = this.max() > 0 ? this.value() / this.max() : 0;
    return formatNumber(share, { style: 'percent' }, this.locale);
  });
  protected readonly spoken = computed(() => {
    const target = this.target();
    if (target === null) return this.text();
    const goal = this.format()
      ? formatNumber(target, this.format()!, this.locale)
      : formatNumber(this.max() > 0 ? target / this.max() : 0, { style: 'percent' }, this.locale);
    return `${this.text()}, target ${goal}`;
  });
}
