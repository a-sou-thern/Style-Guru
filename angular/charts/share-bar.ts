import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { colorClass } from './chart-base';
import { ChartCore, type ChartReading } from './chart-core';
import { ChartFrame } from './chart-frame';
import type { TableColumn } from './data-table';
import { formatNumber } from './format';
import { round } from './scale';
import type { SharePart } from './types';

/** The gap between parts. */
const GAP = 2;

/**
 * A share bar: the parts of one whole, with each share in the key. Use it where you might reach
 * for a pie. Two to five parts, largest first, with the rest grouped as "Other".
 * <sg-share-bar heading="Where the budget goes" [parts]="[{ name: 'Staff', value: 44 }, …]" />
 */
@Component({
  selector: 'sg-share-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartFrame],
  template: `
    <sg-chart-frame [chart]="this">
      <svg class="chart-svg" [attr.viewBox]="viewBox()" aria-hidden="true" focusable="false">
        <g class="chart-grow-right">
          @for (p of blocks(); track p.name; let i = $index) {
            <rect
              class="chart-bar"
              [class]="p.cls"
              [class.is-dim]="active() !== null && active() !== i"
              y="0"
              [attr.x]="p.x"
              [attr.width]="p.w"
              [attr.height]="box().height"
            />
          }
        </g>
      </svg>
    </sg-chart-frame>
  `,
})
export class ShareBar extends ChartCore {
  readonly parts = input.required<readonly SharePart[]>();
  /** What the parts are, for the table view: "Department". */
  readonly partName = input('Part');
  /** What is being shared out, for the table view: "Budget". */
  readonly valueName = input('Amount');

  private readonly shown = computed(() => {
    // A share can't be less than nothing, so parts at or below zero have no block.
    const parts = this.parts().filter((p) => p.value > 0);
    const total = parts.reduce((sum, p) => sum + p.value, 0);
    let next = 0;
    return parts.map((p) => ({
      ...p,
      share: p.value / total,
      cls: colorClass(p.compare ? 0 : (p.color ?? ++next)),
    }));
  });
  readonly count = computed(() => this.shown().length);
  override readonly legend = computed(() =>
    this.shown().map((p) => ({
      name: p.name,
      cls: p.cls,
      mark: 'bar' as const,
      value: this.percent(p.share),
    })),
  );

  protected readonly viewBox = computed(() => `0 0 ${this.box().width} ${this.box().height}`);
  protected readonly blocks = computed(() => {
    const parts = this.shown();
    const room = Math.max(0, this.box().width - GAP * (parts.length - 1));
    let x = 0;
    return parts.map((p) => {
      const w = p.share * room;
      const block = { name: p.name, cls: p.cls, x: round(x), w: round(w) };
      x += w + GAP;
      return block;
    });
  });
  readonly anchor = computed(() => {
    const b = this.blocks()[this.active() ?? 0];
    return { x: b ? b.x + b.w / 2 : 0, y: this.box().height + 8, up: false };
  });

  private percent(share: number): string {
    // Under one percent still counts for something, so never say 0%.
    if (share < 0.005) return '<' + formatNumber(0.01, { style: 'percent' }, this.locale);
    return formatNumber(share, { style: 'percent' }, this.locale);
  }
  titleOf(index: number): string {
    return this.shown()[index].name;
  }
  rowsOf(index: number): ChartReading[] {
    const p = this.shown()[index];
    return [
      { name: 'of the total', value: this.percent(p.share), cls: p.cls },
      { name: this.valueName().toLowerCase(), value: this.text(p.value) },
    ];
  }
  override describe(index: number): string {
    const p = this.shown()[index];
    return p
      ? `${p.name}: ${this.percent(p.share)}, ${this.valueName()} ${this.text(p.value)}`
      : '';
  }
  readonly columns = computed<TableColumn[]>(() => [
    { key: 'name', label: this.partName() },
    { key: 'value', label: this.valueName(), kind: 'number', format: this.format() },
    {
      key: 'share',
      label: 'Share',
      kind: 'number',
      format: { style: 'percent', maximumFractionDigits: 1 },
    },
  ]);
  readonly rows = computed(() =>
    this.shown().map(({ name, value, share }) => ({ name, value, share })),
  );

  indexAt(x: number): number {
    const after = this.blocks().findIndex((b) => x < b.x + b.w + GAP / 2);
    return after < 0 ? this.count() - 1 : after;
  }
}
