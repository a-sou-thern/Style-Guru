import { Directive, computed, input } from '@angular/core';
import { ChartCore, type ChartKey, type ChartReading } from './chart-core';
import type { TableColumn, TableRow } from './data-table';
import type { ChartReference, ChartSeries } from './types';

/** What the charts with labels and series share. */
@Directive()
export abstract class ChartBase extends ChartCore {
  /** The names along the axis: months, products, regions. */
  readonly labels = input.required<readonly string[]>();
  /** What the labels are, for the table view: "Month", "Region". */
  readonly labelName = input('Period');
  readonly series = input.required<readonly ChartSeries[]>();
  /** A target or limit, drawn as a dashed line with its name. */
  readonly reference = input<ChartReference | null>(null);

  /** The series with their colour classes. */
  readonly drawn = computed(() => {
    let next = 0;
    return this.series().map((s) => {
      const slot = s.compare ? 0 : (s.color ?? ++next);
      return { ...s, cls: colorClass(slot) };
    });
  });

  readonly count = computed(() => this.labels().length);
  override readonly start: () => number = computed(() => this.count() - 1);
  override readonly hasData = computed(
    () => this.count() > 0 && this.series().some((s) => s.values.some((v) => v !== null)),
  );

  titleOf(index: number): string {
    return this.labels()[index];
  }
  rowsOf(index: number): ChartReading[] {
    const rows: ChartReading[] = this.drawn().map((s) => ({
      name: s.name,
      cls: s.cls,
      value: this.text(s.values[index]),
    }));
    const ref = this.reference();
    if (ref) rows.push({ name: ref.name, cls: 'chart-ref-key', value: this.text(ref.value) });
    return rows;
  }
  /** Every series, for the key. */
  protected keys(mark: ChartKey['mark']): ChartKey[] {
    return this.drawn().map((s) => ({ name: s.name, cls: s.cls, mark }));
  }

  protected readonly baseColumns = computed<TableColumn[]>(() => {
    const number = { kind: 'number' as const, format: this.format() };
    const ref = this.reference();
    return [
      { key: 'label', label: this.labelName() },
      ...this.series().map((s, i) => ({ key: 's' + i, label: s.name, ...number })),
      ...(ref ? [{ key: 'ref', label: ref.name, ...number }] : []),
    ];
  });
  protected readonly baseRows = computed<TableRow[]>(() =>
    this.labels().map((label, i) => ({
      label,
      ref: this.reference()?.value ?? null,
      ...Object.fromEntries(this.series().map((s, n) => ['s' + n, s.values[i] ?? null])),
    })),
  );
  /** The table view. A chart with more to show adds to the base columns and rows. */
  readonly columns: () => TableColumn[] = this.baseColumns;
  readonly rows: () => TableRow[] = this.baseRows;
}

/** The class for a series colour. Past five they can't be told apart, so the rest go grey. */
export function colorClass(slot: number): string {
  return slot >= 1 && slot <= 5 ? `chart-c${slot}` : 'chart-c0';
}
