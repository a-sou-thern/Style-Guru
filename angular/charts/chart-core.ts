import {
  Directive,
  LOCALE_ID,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import type { TableColumn, TableRow } from './data-table';
import { axisFormat, formatNumber } from './format';
import type { ChartSize, NumberFormat } from './types';

/** An entry in the key above a chart. */
export interface ChartKey {
  name: string;
  /** The colour class, such as chart-c1. */
  cls: string;
  mark: 'line' | 'bar' | 'band' | 'dash';
  /** A number to show after the name. */
  value?: string;
}

/** One line of a reading: what the tooltip shows and a screen reader says. */
export interface ChartReading {
  name: string;
  value: string;
  /** The colour class of its mark, or nothing for no mark. */
  cls?: string;
}

/**
 * What every chart in a frame shares, whatever its data looks like. A chart is a list of things to
 * read, one at a time: a month, a bar, a cell, a dot. For a chart with labels and series, extend
 * ChartBase instead, which fills in most of this.
 */
@Directive()
export abstract class ChartCore {
  protected readonly locale = inject(LOCALE_ID);

  /** What the chart shows. Say the finding if there is one: "Sign-ups doubled in May". */
  readonly heading = input.required<string>();
  /** A quieter line under the heading: the unit, the period, the source. */
  readonly note = input('');
  /** Heading level, so the chart fits the page outline. */
  readonly level = input<2 | 3 | 4>(3);
  readonly size = input<ChartSize>('m');
  readonly format = input<NumberFormat>({});
  /** Hides the button that swaps the chart for a table. Only when the same numbers are beside it. */
  readonly hideTable = input(false, { transform: booleanAttribute });
  /** New numbers are on their way: keeps the old ones on screen, dimmed. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Shown in place of the chart when there are no numbers. */
  readonly empty = input('No data yet');

  /** The space for the drawing, measured by the frame. The starting value is used before that. */
  readonly box = signal({ width: 600, height: 240 });
  /** Which thing is being read (by pointer, touch or keyboard), or null. */
  readonly active = signal<number | null>(null);

  /** How many things there are to read. */
  abstract readonly count: () => number;
  /** The heading of a reading, and what it says. */
  abstract titleOf(index: number): string;
  abstract rowsOf(index: number): ChartReading[];
  /** The thing nearest a point in the drawing. */
  abstract indexAt(x: number, y: number): number;
  /** Where the tooltip points, in pixels from the top left. It opens up or down, whichever has room. */
  abstract readonly anchor: () => { x: number; y: number; up?: boolean };
  /** The table view. */
  abstract readonly columns: () => TableColumn[];
  abstract readonly rows: () => TableRow[];

  /** The key above the chart. Empty for none. */
  readonly legend: () => ChartKey[] = () => [];
  /** Which way the things run, for the arrow keys. */
  readonly direction: () => 'across' | 'down' = () => 'across';
  /** What a screen reader starts on: the first thing, or the last where that is the latest. */
  readonly start: () => number = () => 0;
  readonly hasData: () => boolean = computed(() => this.count() > 0);

  /** Where a key moves to, or null for a key the chart doesn't use. */
  move(from: number, key: string): number | null {
    const down = this.direction() === 'down';
    switch (key) {
      case 'ArrowRight':
        return from + 1;
      case 'ArrowLeft':
        return from - 1;
      case 'ArrowUp':
        return from + (down ? -1 : 1);
      case 'ArrowDown':
        return from + (down ? 1 : -1);
      case 'Home':
        return 0;
      case 'End':
        return this.count() - 1;
      default:
        return null;
    }
  }

  text(value: number | null | undefined): string {
    return formatNumber(value, this.format(), this.locale);
  }
  protected axisText(ticks: readonly number[]): string[] {
    const format = axisFormat(this.format(), ticks);
    return ticks.map((t) => formatNumber(t, format, this.locale));
  }
  /** One reading as a sentence, for screen readers. */
  describe(index: number): string {
    const rows = this.rowsOf(index).map((r) => `${r.name} ${r.value}`);
    return `${this.titleOf(index)}: ${rows.join(', ')}`;
  }
}
