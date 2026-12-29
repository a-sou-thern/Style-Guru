import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { linePath, position } from './scale';
import type { ChartSize } from './types';

/**
 * A sparkline: the shape of a trend, with no axes. Always put it next to the number it explains.
 * <sg-sparkline [values]="[4, 6, 5, 9]" label="Rising over six weeks" />
 */
@Component({
  selector: 'sg-sparkline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sparkline', '[class]': "'sparkline-' + size()" },
  template: `
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      [attr.role]="label() ? 'img' : null"
      [attr.aria-label]="label() || null"
      [attr.aria-hidden]="label() ? null : true"
      focusable="false"
    >
      <path class="sparkline-line" [attr.d]="path()" />
    </svg>
    @if (end(); as e) {
      <span class="sparkline-dot" [style.top.%]="e.y"></span>
    }
  `,
})
export class Sparkline {
  readonly values = input.required<readonly (number | null)[]>();
  readonly size = input<ChartSize>('m');
  /** What the shape says, for screen readers. Leave it out when the words beside it say the same. */
  readonly label = input('');

  private readonly points = computed(() => {
    const values = this.values();
    const known = values.filter((v): v is number => v !== null);
    const min = Math.min(...known);
    const max = Math.max(...known);
    return values.map((v, i) =>
      v === null
        ? null
        : {
            x: position(i, 0, values.length - 1, 0, 100),
            // A flat line sits in the middle.
            y: min === max ? 50 : position(v, min, max, 100, 0),
          },
    );
  });
  protected readonly path = computed(() => linePath(this.points()));
  protected readonly end = computed(() => this.points().at(-1) ?? null);
}
