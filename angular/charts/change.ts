import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  computed,
  inject,
  input,
} from '@angular/core';
import { formatNumber } from './format';
import type { GoodWhen, NumberFormat } from './types';

/** Percent with at most one decimal: 12.4%. Changes are given as 12.4, not 0.124. */
export const PERCENT: NumberFormat = { style: 'unit', unit: 'percent', maximumFractionDigits: 1 };

/**
 * A change: an arrow for the direction, and a word as well as a colour for good or bad.
 * <sg-change [value]="12.4" since="last month" />
 */
@Component({
  selector: 'sg-change',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'change', '[class]': "'change-' + tone()" },
  template: `
    @if (value() === null) {
      <span>{{ since() ? 'Nothing to compare with' : 'No data' }}</span>
    } @else {
      <span class="change-value">
        <svg class="icon" aria-hidden="true" focusable="false">
          <use [attr.href]="'icons.svg#' + icon()"></use></svg
        ><span class="sr-only">{{ way() }}</span
        >{{ text() }}{{ unit() && ' ' + unit() }}
      </span>
      @if (since()) {
        <span class="change-note">{{ words() }} {{ since() }}</span>
      } @else if (tone() !== 'same') {
        <span class="sr-only">, {{ tone() }}</span>
      }
    }
  `,
})
export class Change {
  private readonly locale = inject(LOCALE_ID);
  /** The change, already worked out. percentChange() does it for two numbers. */
  readonly value = input.required<number | null>();
  readonly format = input<NumberFormat>(PERCENT);
  /** A word after the number, for units Intl.NumberFormat doesn't have: "pt" for percentage points. */
  readonly unit = input('');
  readonly goodWhen = input<GoodWhen>('up');
  /** What it is compared with: "last month". */
  readonly since = input('');

  protected readonly text = computed(() =>
    formatNumber(Math.abs(this.value() ?? 0), this.format(), this.locale),
  );
  /** A change too small to show counts as no change, so it never reads "up 0%". */
  private readonly sign = computed(() => {
    const zero = formatNumber(0, this.format(), this.locale);
    return this.text() === zero ? 0 : Math.sign(this.value() ?? 0);
  });
  protected readonly icon = computed(() =>
    this.sign() > 0 ? 'arrow-up' : this.sign() < 0 ? 'arrow-down' : 'minus',
  );
  protected readonly way = computed(() =>
    this.sign() > 0 ? 'Up ' : this.sign() < 0 ? 'Down ' : 'No change, ',
  );
  protected readonly tone = computed(() => {
    if (!this.sign() || this.goodWhen() === 'none') return 'same';
    return this.sign() > 0 === (this.goodWhen() === 'up') ? 'better' : 'worse';
  });
  protected readonly words = computed(() => {
    if (!this.sign()) return 'same as';
    return this.tone() === 'same' ? 'on' : this.tone() + ' than';
  });
}
