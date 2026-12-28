import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  LOCALE_ID,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Change, PERCENT } from './change';
import { formatNumber } from './format';
import { Sparkline } from './sparkline';
import type { ChartSize, GoodWhen, NumberFormat } from './types';

export interface TableColumn {
  /** The name of the value in each row. */
  key: string;
  label: string;
  /** text (the default), number (right-aligned), change (arrow and colour) or trend (a sparkline). */
  kind?: 'text' | 'number' | 'change' | 'trend';
  format?: NumberFormat;
  /** For a change column: whether a rise is good news. A row can set its own with goodWhen. */
  goodWhen?: GoodWhen;
}

export type TableCell = string | number | null | undefined | readonly (number | null)[];
/** One row: a value for each column key, and optionally its own number format and goodWhen. */
export interface TableRow {
  [key: string]: TableCell | NumberFormat;
  format?: NumberFormat;
  goodWhen?: GoodWhen;
  /** For this row's change: another format or unit, such as points for a row of percentages. */
  changeFormat?: NumberFormat;
  changeUnit?: string;
}

/**
 * A data table: exact numbers, sorting, a total row and a heading that stays put as you scroll.
 * <sg-data-table caption="Channels" [columns]="columns" [rows]="rows" sortable />
 */
@Component({
  selector: 'sg-data-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Change, Sparkline],
  host: { class: 'data-table', '[class]': "'data-table-' + size()" },
  template: `
    <div
      #scroller
      class="data-table-scroll"
      [class.is-capped]="scroll()"
      [attr.role]="scrolls() ? 'region' : null"
      [attr.aria-label]="scrolls() ? caption() : null"
      [attr.tabindex]="scrolls() ? 0 : null"
    >
      <table #table class="table">
        <caption [class.sr-only]="!showCaption()">
          {{
            caption()
          }}
        </caption>
        <thead>
          <tr>
            @for (c of columns(); track c.key) {
              <th
                scope="col"
                [class.numeric]="right(c)"
                [attr.aria-sort]="sortable() && c.kind !== 'trend' ? order(c.key) : null"
              >
                @if (sortable() && c.kind !== 'trend') {
                  <button type="button" class="data-table-sort" (click)="sortBy(c)">
                    {{ c.label
                    }}<svg class="icon" aria-hidden="true" focusable="false">
                      <use
                        [attr.href]="
                          'icons.svg#' +
                          (order(c.key) === 'ascending' ? 'chevron-up' : 'chevron-down')
                        "
                      ></use>
                    </svg>
                  </button>
                } @else {
                  {{ c.label }}
                }
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of sorted(); track $index) {
            <tr>
              @for (c of columns(); track c.key; let first = $first) {
                @if (first) {
                  <th scope="row">{{ text(row, c) }}</th>
                } @else {
                  <td [class.numeric]="right(c)">
                    @switch (c.kind) {
                      @case ('change') {
                        <sg-change
                          [value]="number(row, c)"
                          [format]="row.changeFormat ?? c.format ?? percent"
                          [unit]="row.changeUnit ?? ''"
                          [goodWhen]="row.goodWhen ?? c.goodWhen ?? 'up'"
                        />
                      }
                      @case ('trend') {
                        <sg-sparkline
                          size="s"
                          [values]="trend(row, c)"
                          [label]="'Trend of ' + text(row, columns()[0])"
                        />
                      }
                      @default {
                        {{ text(row, c) }}
                      }
                    }
                  </td>
                }
              }
            </tr>
          }
        </tbody>
        @if (total(); as t) {
          <tfoot>
            <tr>
              @for (c of columns(); track c.key; let first = $first) {
                @if (first) {
                  <th scope="row">{{ text(t, c) }}</th>
                } @else {
                  <td [class.numeric]="right(c)">
                    @if (c.kind === 'change') {
                      <sg-change
                        [value]="number(t, c)"
                        [format]="t.changeFormat ?? c.format ?? percent"
                        [unit]="t.changeUnit ?? ''"
                        [goodWhen]="t.goodWhen ?? c.goodWhen ?? 'up'"
                      />
                    } @else if (c.kind !== 'trend' && t[c.key] !== undefined) {
                      {{ text(t, c) }}
                    }
                  </td>
                }
              }
            </tr>
          </tfoot>
        }
      </table>
    </div>
  `,
})
export class DataTable {
  private readonly locale = inject(LOCALE_ID);
  /** What the table holds. Screen readers always hear it; showCaption makes it visible. */
  readonly caption = input.required<string>();
  readonly showCaption = input(false, { transform: booleanAttribute });
  readonly columns = input.required<readonly TableColumn[]>();
  readonly rows = input.required<readonly TableRow[]>();
  /** A last row that stays last when the table is sorted. */
  readonly total = input<TableRow | null>(null);
  readonly sortable = input(false, { transform: booleanAttribute });
  /** Limits the height to the large chart size. The rows scroll and the headings stay. */
  readonly scroll = input(false, { transform: booleanAttribute });
  /** Row height: s is tight, m is standard, l is roomy. */
  readonly size = input<ChartSize>('m');

  protected readonly percent = PERCENT;
  protected readonly scrolls = signal(false);
  private readonly sort = signal<{ key: string; down: boolean } | null>(null);
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');
  private readonly table = viewChild.required<ElementRef<HTMLElement>>('table');

  protected readonly sorted = computed(() => {
    const sort = this.sort();
    if (!sort) return this.rows();
    const compare = new Intl.Collator(this.locale, { numeric: true }).compare;
    return [...this.rows()].sort((a, b) => {
      const x = a[sort.key] as TableCell;
      const y = b[sort.key] as TableCell;
      // Missing values stay at the bottom either way.
      const gone = Number(x === null || x === undefined) - Number(y === null || y === undefined);
      if (gone || x === null || x === undefined) return gone;
      const order =
        typeof x === 'number' && typeof y === 'number' ? x - y : compare(`${x}`, `${y}`);
      return sort.down ? -order : order;
    });
  });

  constructor() {
    // A table that scrolls must be reachable by keyboard; one that fits must not add a tab stop.
    effect((onCleanup) => {
      const box = this.scroller().nativeElement;
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() =>
        this.scrolls.set(
          box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1,
        ),
      );
      observer.observe(box);
      observer.observe(this.table().nativeElement);
      onCleanup(() => observer.disconnect());
    });
  }

  protected right(c: TableColumn): boolean {
    return c.kind === 'number' || c.kind === 'change';
  }
  protected text(row: TableRow, c: TableColumn): string {
    const value = row[c.key];
    if (c.kind === 'number' || typeof value === 'number') {
      return formatNumber(this.number(row, c), row.format ?? c.format ?? {}, this.locale);
    }
    return typeof value === 'string' ? value : '';
  }
  protected number(row: TableRow, c: TableColumn): number | null {
    const value = row[c.key];
    return typeof value === 'number' ? value : null;
  }
  protected trend(row: TableRow, c: TableColumn): readonly (number | null)[] {
    const value = row[c.key];
    return Array.isArray(value) ? value : [];
  }

  protected order(key: string): 'ascending' | 'descending' | 'none' {
    const sort = this.sort();
    return sort?.key !== key ? 'none' : sort.down ? 'descending' : 'ascending';
  }
  /** Numbers start with the largest, words start with A. A second click turns it round. */
  protected sortBy(c: TableColumn): void {
    const sort = this.sort();
    this.sort.set({ key: c.key, down: sort?.key === c.key ? !sort.down : this.right(c) });
  }
}
