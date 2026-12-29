import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ChartCore, type ChartReading } from './chart-core';
import { ChartFrame } from './chart-frame';
import type { TableColumn } from './data-table';
import { labelWidth, nearest, niceTicks, placeLabels, position, round } from './scale';
import type { QuadrantPoint } from './types';

/**
 * A quadrant chart: ranks items on two measures, such as impact and effort.
 * <sg-quadrant-chart heading="What to do first" xName="Effort" yName="Impact"
 *   [corners]="['Quick wins', 'Big projects', 'Fill-ins', 'Leave']" [points]="ideas" />
 */
@Component({
  selector: 'sg-quadrant-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartFrame],
  template: `
    <sg-chart-frame [chart]="this">
      @let v = view();
      <svg class="chart-svg" [attr.viewBox]="v.viewBox" aria-hidden="true" focusable="false">
        <rect
          class="chart-edge"
          x="0.5"
          [attr.y]="v.top"
          [attr.width]="v.width - 1"
          [attr.height]="v.bottom - v.top"
        />
        <line
          class="chart-axis"
          x1="0"
          [attr.x2]="v.width"
          [attr.y1]="v.middleY"
          [attr.y2]="v.middleY"
        />
        <line
          class="chart-axis"
          [attr.x1]="v.middleX"
          [attr.x2]="v.middleX"
          [attr.y1]="v.top"
          [attr.y2]="v.bottom"
        />
        <text class="chart-text" x="0" y="10">{{ yName() }} ↑</text>
        <text class="chart-text" text-anchor="end" [attr.x]="v.width" [attr.y]="v.bottom + 16">
          {{ xName() }} →
        </text>
        @for (c of v.corners; track $index) {
          <text
            class="chart-text chart-corner"
            [attr.text-anchor]="c.anchor"
            [attr.x]="c.x"
            [attr.y]="c.y"
          >
            {{ c.text }}
          </text>
        }
        @for (d of v.dots; track d.i) {
          <circle
            class="chart-dot"
            [class]="d.cls"
            [class.is-dim]="active() !== null && active() !== d.i"
            [attr.cx]="d.x"
            [attr.cy]="d.y"
            [attr.r]="d.r"
          />
        }
        @for (d of v.dots; track d.i) {
          @if (d.label; as l) {
            <text
              class="chart-text chart-name chart-halo"
              [class.is-dim]="active() !== null && active() !== d.i"
              [attr.text-anchor]="l.anchor"
              [attr.x]="l.x"
              [attr.y]="l.y"
              dy="0.32em"
            >
              {{ d.text }}
            </text>
          }
        }
      </svg>
    </sg-chart-frame>
  `,
})
export class QuadrantChart extends ChartCore {
  readonly points = input.required<readonly QuadrantPoint[]>();
  readonly xName = input.required<string>();
  readonly yName = input.required<string>();
  /** What each corner means: top left, top right, bottom left, bottom right. */
  readonly corners = input<readonly [string, string, string, string]>(['', '', '', '']);
  /** The lowest and highest value on each scale, such as [0, 10]. Left out, they fit the data. */
  readonly xRange = input<readonly [number, number] | null>(null);
  readonly yRange = input<readonly [number, number] | null>(null);
  /** Where the lines cross. Left out, they cross half way. */
  readonly split = input<{ x: number; y: number } | null>(null);
  /** The point to pick out. It keeps the colour and the others go grey. */
  readonly highlight = input<string | null>(null);
  /** What the points are, for the table view: "Idea". */
  readonly pointName = input('Item');

  /** From left to right, so the arrow keys follow the picture. */
  private readonly sorted = computed(() =>
    [...this.points()].sort((a, b) => a.x - b.x || a.y - b.y),
  );
  readonly count = computed(() => this.sorted().length);

  private readonly scales = computed(() => {
    const fit = (values: number[], range: readonly [number, number] | null) => {
      if (range) return range;
      const ticks = niceTicks(Math.min(...values), Math.max(...values), 4);
      return [ticks[0], ticks[ticks.length - 1]] as const;
    };
    const points = this.sorted();
    if (!points.length)
      return { x: [0, 1] as const, y: [0, 1] as const, split: { x: 0.5, y: 0.5 } };
    const x = fit(
      points.map((p) => p.x),
      this.xRange(),
    );
    const y = fit(
      points.map((p) => p.y),
      this.yRange(),
    );
    return { x, y, split: this.split() ?? { x: (x[0] + x[1]) / 2, y: (y[0] + y[1]) / 2 } };
  });
  private corner(p: QuadrantPoint): string {
    const { split } = this.scales();
    return this.corners()[(p.y >= split.y ? 0 : 2) + (p.x >= split.x ? 1 : 0)];
  }

  protected readonly view = computed(() => {
    const { width, height } = this.box();
    const { x, y, split } = this.scales();
    const active = this.active();
    const highlight = this.highlight();
    const top = 18;
    const bottom = height - 22;
    const r = this.size() === 's' ? 5 : 6;
    // Dots stay clear of the edges, even at the very ends of the scale.
    const xOf = (v: number) => round(position(v, x[0], x[1], r + 4, width - r - 4));
    const yOf = (v: number) => round(position(v, y[0], y[1], bottom - r - 4, top + r + 4));

    const words = this.corners();
    const corners = [
      { text: words[0], x: 8, y: top + 16, anchor: 'start' },
      { text: words[1], x: width - 8, y: top + 16, anchor: 'end' },
      { text: words[2], x: 8, y: bottom - 8, anchor: 'start' },
      { text: words[3], x: width - 8, y: bottom - 8, anchor: 'end' },
    ].filter((c) => c.text);

    const dots = this.sorted().map((p, i) => ({
      i,
      text: p.name,
      x: xOf(p.x),
      y: yOf(p.y),
      r: i === active ? r + 2 : r,
      cls: highlight !== null && p.name !== highlight ? 'chart-c0' : 'chart-c1',
    }));
    // The picked-out point gets its name first.
    const order = [...dots].sort(
      (a, b) => Number(b.text === highlight) - Number(a.text === highlight),
    );
    const placed = placeLabels(
      order.map((d) => ({ ...d, r })),
      { left: 4, right: width - 4, top: top + 2, bottom: bottom - 2 },
      corners.map((c) => {
        const w = labelWidth(c.text);
        const left = c.anchor === 'end' ? c.x - w : c.x;
        return { left, right: left + w, top: c.y - 12, bottom: c.y + 4 };
      }),
      [
        { x1: 0, y1: yOf(split.y), x2: width, y2: yOf(split.y) },
        { x1: xOf(split.x), y1: top, x2: xOf(split.x), y2: bottom },
      ],
    );
    const labels = new Map(order.map((d, k) => [d.i, placed[k]]));

    return {
      viewBox: `0 0 ${width} ${height}`,
      width,
      top,
      bottom,
      middleX: xOf(split.x),
      middleY: yOf(split.y),
      corners,
      dots: dots.map((d) => ({ ...d, label: labels.get(d.i) ?? null })),
    };
  });
  readonly anchor = computed(() => {
    const d = this.view().dots[this.active() ?? 0];
    if (!d) return { x: 0, y: 0 };
    const up = d.y > this.box().height / 2;
    return { x: d.x, y: up ? d.y - 12 : d.y + 12, up };
  });

  titleOf(index: number): string {
    const p = this.sorted()[index];
    const corner = this.corner(p);
    return corner ? `${p.name} (${corner})` : p.name;
  }
  rowsOf(index: number): ChartReading[] {
    const p = this.sorted()[index];
    return [
      { name: this.yName(), value: this.text(p.y) },
      { name: this.xName(), value: this.text(p.x) },
    ];
  }
  readonly columns = computed<TableColumn[]>(() => [
    { key: 'name', label: this.pointName() },
    { key: 'y', label: this.yName(), kind: 'number', format: this.format() },
    { key: 'x', label: this.xName(), kind: 'number', format: this.format() },
    ...(this.corners().some(Boolean) ? [{ key: 'corner', label: 'Where it falls' }] : []),
  ]);
  readonly rows = computed(() =>
    this.points().map((p) => ({ name: p.name, x: p.x, y: p.y, corner: this.corner(p) })),
  );

  indexAt(x: number, y: number): number {
    return nearest(this.view().dots, x, y);
  }
}
