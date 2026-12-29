import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  computed,
  inject,
  input,
} from '@angular/core';
import { Change, PERCENT } from './change';
import { formatNumber } from './format';
import { Sparkline } from './sparkline';
import type { ChartSize, GoodWhen, NumberFormat } from './types';

/**
 * A metric tile: one number, how it changed and, if you like, its trend.
 * <sg-metric label="Visitors" [value]="48210" [change]="12.4" since="last month" [trend]="weeks" />
 */
@Component({
  selector: 'sg-metric',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Change, Sparkline],
  host: {
    class: 'metric',
    '[class]': "'metric-' + size()",
    '[attr.aria-busy]': 'loading() || null',
  },
  template: `
    <p class="metric-label">{{ label() }}</p>
    <p class="metric-value">{{ text() }}</p>
    @if (change() !== undefined) {
      <sg-change
        [value]="change() ?? null"
        [format]="changeFormat()"
        [unit]="changeUnit()"
        [goodWhen]="goodWhen()"
        [since]="since()"
      />
    }
    @if (trend().length > 1) {
      <sg-sparkline [values]="trend()" [size]="size()" />
    }
  `,
})
export class Metric {
  private readonly locale = inject(LOCALE_ID);
  readonly label = input.required<string>();
  readonly value = input.required<number | null>();
  readonly format = input<NumberFormat>({});
  /** The change to show. Null means there was nothing to compare with. Leave it out for no change line. */
  readonly change = input<number | null>();
  readonly changeFormat = input<NumberFormat>(PERCENT);
  /** A word after the change, such as "pt" for the gap between two percentages. */
  readonly changeUnit = input('');
  readonly goodWhen = input<GoodWhen>('up');
  readonly since = input('');
  readonly trend = input<readonly (number | null)[]>([]);
  readonly size = input<ChartSize>('m');
  readonly loading = input(false);

  protected readonly text = computed(() => formatNumber(this.value(), this.format(), this.locale));
}
