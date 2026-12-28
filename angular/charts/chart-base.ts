import {
  Directive,
  LOCALE_ID,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { axisFormat, formatNumber } from './format';
import type { ChartReference, ChartSeries, ChartSize, NumberFormat } from './types';

/** What the charts with axes share: their inputs, their size on screen and the point being read. */
@Directive()
export abstract class ChartBase {
  private readonly locale = inject(LOCALE_ID);

  /** What the chart shows. Say the finding if there is one: "Sign-ups doubled in May". */
  readonly heading = input.required<string>();
  /** A quieter line under the heading: the unit, the period, the source. */
  readonly note = input('');
  /** Heading level, so the chart fits the page outline. */
  readonly level = input<2 | 3 | 4>(3);
  /** The names along the axis: months, products, regions. */
  readonly labels = input.required<readonly string[]>();
  /** What the labels are, for the table view: "Month", "Region". */
  readonly labelName = input('Period');
  readonly series = input.required<readonly ChartSeries[]>();
  readonly size = input<ChartSize>('m');
  readonly format = input<NumberFormat>({});
  /** A target or limit, drawn as a dashed line with its name. */
  readonly reference = input<ChartReference | null>(null);
  /** Hides the button that swaps the chart for a table. Only when the same numbers are beside it. */
  readonly hideTable = input(false, { transform: booleanAttribute });
  /** New numbers are on their way: keeps the old ones on screen, dimmed. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Shown in place of the chart when there are no numbers. */
  readonly empty = input('No data yet');

  /** The space for the drawing, measured by the frame. The starting value is used before that. */
  readonly box = signal({ width: 600, height: 240 });
  /** The label being read (by pointer, touch or keyboard), or null. */
  readonly active = signal<number | null>(null);

  /** Which way the labels run. Decides which arrow keys and which pointer direction move along them. */
  abstract readonly direction: () => 'across' | 'down';
  /** Where the tooltip points, in pixels from the top left of the drawing. */
  abstract readonly anchor: () => { x: number; y: number };
  /** Which kind of mark the key shows. */
  abstract readonly mark: 'line' | 'bar';
  /** Whether the chart needs a key above it. */
  abstract readonly showLegend: () => boolean;
  /** The label nearest a point in the drawing. */
  abstract indexAt(x: number, y: number): number;

  /** The series with their colour classes. */
  readonly drawn = computed(() => {
    let next = 0;
    return this.series().map((s) => {
      const slot = s.compare ? 0 : (s.color ?? ++next);
      // Past five, colours can't be told apart, so the rest go grey rather than repeat a colour.
      return { ...s, cls: slot >= 1 && slot <= 5 ? `chart-c${slot}` : 'chart-c0' };
    });
  });
  readonly hasData = computed(
    () => this.labels().length > 0 && this.series().some((s) => s.values.some((v) => v !== null)),
  );

  text(value: number | null | undefined): string {
    return formatNumber(value, this.format(), this.locale);
  }
  protected axisText(ticks: readonly number[]): string[] {
    const format = axisFormat(this.format(), ticks);
    return ticks.map((t) => formatNumber(t, format, this.locale));
  }
  /** One label's numbers as a sentence, for screen readers. */
  describe(index: number): string {
    const parts = this.series().map((s) => `${s.name} ${this.text(s.values[index])}`);
    const ref = this.reference();
    if (ref) parts.push(`${ref.name} ${this.text(ref.value)}`);
    return `${this.labels()[index]}: ${parts.join(', ')}`;
  }
}
