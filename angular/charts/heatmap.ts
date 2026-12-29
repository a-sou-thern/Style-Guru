import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ChartCore, type ChartKey, type ChartReading } from './chart-core';
import { ChartFrame } from './chart-frame';
import type { TableColumn, TableRow } from './data-table';
import { labelWidth, round } from './scale';

const GAP = 2;
const STEPS = 5;

/**
 * A heatmap: a grid where a stronger colour means a higher number. Good for finding when or where
 * things cluster, such as days by hours.
 * <sg-heatmap heading="Mornings are busiest" [labels]="hours" [rowLabels]="days" [values]="grid" />
 */
@Component({
  selector: 'sg-heatmap',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartFrame],
  template: `
    <sg-chart-frame [chart]="this">
      @let v = view();
      <svg class="chart-svg" [attr.viewBox]="v.viewBox" aria-hidden="true" focusable="false">
        @for (l of v.down; track l.i) {
          <text
            class="chart-text"
            text-anchor="end"
            [attr.x]="v.left - 8"
            [attr.y]="l.y"
            dy="0.32em"
          >
            {{ l.text }}
          </text>
        }
        @for (l of v.across; track l.i) {
          <text class="chart-text" text-anchor="middle" [attr.x]="l.x" [attr.y]="v.height - 4">
            {{ l.text }}
          </text>
        }
        @for (c of v.cells; track c.i) {
          <rect
            class="chart-cell"
            [class]="c.cls"
            [class.is-active]="c.i === active()"
            [attr.x]="c.x"
            [attr.y]="c.y"
            [attr.width]="v.w"
            [attr.height]="v.h"
          />
        }
      </svg>
    </sg-chart-frame>
  `,
})
export class Heatmap extends ChartCore {
  /** The names along the bottom, such as hours. */
  readonly labels = input.required<readonly string[]>();
  /** The names down the side, such as days. */
  readonly rowLabels = input.required<readonly string[]>();
  /** One list for each row, with one number for each label. Use null where there is no reading. */
  readonly values = input.required<readonly (readonly (number | null)[])[]>();
  /** What the numbers count, for the tooltip: "Visits". */
  readonly valueName = input('Value');
  /** What the rows are, for the table view: "Day". */
  readonly rowName = input('');

  readonly count = computed(() => this.labels().length * this.rowLabels().length);
  override readonly hasData = computed(
    () => this.count() > 0 && this.values().some((r) => r.some((v) => v !== null)),
  );
  private value(index: number): number | null {
    const across = this.labels().length;
    return this.values()[Math.floor(index / across)]?.[index % across] ?? null;
  }

  /** Round limits that split the numbers into at most five steps. */
  private readonly limits = computed(() => {
    const all = this.values().flatMap((r) => r.filter((v): v is number => v !== null));
    if (!all.length) return [0, 1];
    const min = Math.min(...all);
    const max = Math.max(...all);
    if (min === max) return [min, max];
    // The smallest round step that covers the range in five.
    const power = 10 ** Math.floor(Math.log10((max - min) / STEPS));
    for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 15, 20]) {
      const first = Math.floor(min / (m * power) + 1e-9);
      const last = Math.ceil(max / (m * power) - 1e-9);
      if (last - first <= STEPS) {
        return Array.from(
          { length: last - first + 1 },
          (_, i) => +((first + i) * m * power).toPrecision(12),
        );
      }
    }
    return [min, max];
  });
  /** The colour class for a number: chart-h1 is the lightest, chart-h5 the full colour. */
  private stepClass(step: number): string {
    const steps = this.limits().length - 1;
    // Fewer than five steps still run from the lightest to the full colour.
    return 'chart-h' + (steps < 2 ? STEPS : 1 + Math.round((step * (STEPS - 1)) / (steps - 1)));
  }
  private classOf(value: number | null): string {
    if (value === null) return 'chart-h0';
    const limits = this.limits();
    let step = 0;
    while (step < limits.length - 2 && value >= limits[step + 1]) step++;
    return this.stepClass(step);
  }
  override readonly legend = computed<ChartKey[]>(() => {
    const texts = this.axisText(this.limits());
    return texts.slice(1).map((to, i) => ({
      name: texts[i] === to ? to : `${texts[i]} to ${to}`,
      cls: this.stepClass(i),
      mark: 'bar',
    }));
  });

  protected readonly view = computed(() => {
    const { width, height } = this.box();
    const labels = this.labels();
    const rows = this.rowLabels();
    const left = Math.ceil(Math.min(Math.max(0, ...rows.map(labelWidth)), width * 0.4)) + 8;
    const bottom = height - 20;
    const slotX = (width - left) / Math.max(1, labels.length);
    const slotY = bottom / Math.max(1, rows.length);
    const every = Math.max(1, Math.ceil((Math.max(0, ...labels.map(labelWidth)) + 8) / slotX));
    const everyRow = Math.max(1, Math.ceil(14 / slotY));
    const cut = Math.floor((left - 8) / 7.6);
    return {
      viewBox: `0 0 ${width} ${height}`,
      height,
      left,
      slotX,
      slotY,
      w: round(Math.max(1, slotX - GAP)),
      h: round(Math.max(1, slotY - GAP)),
      down: rows
        .map((text, i) => ({
          i,
          text: text.length > cut ? text.slice(0, Math.max(1, cut - 1)) + '…' : text,
          y: round(slotY * (i + 0.5) - GAP / 2),
        }))
        .filter(({ i }) => i % everyRow === 0),
      across: labels
        .map((text, i) => ({ i, text, x: round(left + slotX * (i + 0.5) - GAP / 2) }))
        .filter(({ i }) => i % every === 0),
      cells: Array.from({ length: this.count() }, (_, i) => ({
        i,
        cls: this.classOf(this.value(i)),
        x: round(left + slotX * (i % labels.length)),
        y: round(slotY * Math.floor(i / labels.length)),
      })),
    };
  });
  readonly anchor = computed(() => {
    const v = this.view();
    const cell = v.cells[this.active() ?? 0];
    if (!cell) return { x: 0, y: 0 };
    const up = cell.y > this.box().height / 2;
    return { x: cell.x + v.w / 2, y: up ? cell.y - 6 : cell.y + v.h + 6, up };
  });

  titleOf(index: number): string {
    const across = this.labels().length;
    return `${this.rowLabels()[Math.floor(index / across)]}, ${this.labels()[index % across]}`;
  }
  rowsOf(index: number): ChartReading[] {
    const value = this.value(index);
    return [{ name: this.valueName(), value: this.text(value), cls: this.classOf(value) }];
  }
  readonly columns = computed<TableColumn[]>(() => [
    { key: 'row', label: this.rowName() || this.valueName() },
    ...this.labels().map((label, i) => ({
      key: 'c' + i,
      label,
      kind: 'number' as const,
      format: this.format(),
    })),
  ]);
  readonly rows = computed<TableRow[]>(() =>
    this.rowLabels().map((row, r) => ({
      row,
      ...Object.fromEntries(this.labels().map((_, c) => ['c' + c, this.values()[r]?.[c] ?? null])),
    })),
  );

  /** The arrows move over the grid. Home and End go to the ends of the row. */
  override move(from: number, key: string): number | null {
    const across = this.labels().length;
    const column = from % across;
    switch (key) {
      case 'ArrowRight':
        return column < across - 1 ? from + 1 : from;
      case 'ArrowLeft':
        return column > 0 ? from - 1 : from;
      case 'ArrowDown':
        return from + across < this.count() ? from + across : from;
      case 'ArrowUp':
        return from >= across ? from - across : from;
      case 'Home':
        return from - column;
      case 'End':
        return from - column + across - 1;
      default:
        return null;
    }
  }
  indexAt(x: number, y: number): number {
    const { left, slotX, slotY } = this.view();
    const across = this.labels().length;
    const within = (n: number, count: number) => Math.max(0, Math.min(count - 1, Math.floor(n)));
    return within(y / slotY, this.rowLabels().length) * across + within((x - left) / slotX, across);
  }
}
