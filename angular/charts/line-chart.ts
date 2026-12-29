import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { ChartBase } from './chart-base';
import type { ChartKey, ChartReading } from './chart-core';
import { ChartFrame } from './chart-frame';
import type { TableColumn, TableRow } from './data-table';
import { labelWidth, linePath, niceTicks, position, round } from './scale';
import type { ChartBand } from './types';

/**
 * A line chart: how something changes over time.
 * <sg-line-chart heading="Visitors" [labels]="months" [series]="[{ name: 'Visitors', values }]" />
 */
@Component({
  selector: 'sg-line-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartFrame],
  template: `
    <sg-chart-frame [chart]="this">
      @let v = view();
      <svg class="chart-svg" [attr.viewBox]="v.viewBox" aria-hidden="true" focusable="false">
        @for (t of v.ticks; track t.value) {
          <line
            [class]="t.value === 0 ? 'chart-axis' : 'chart-grid'"
            [attr.x1]="v.left"
            [attr.x2]="v.right"
            [attr.y1]="t.y"
            [attr.y2]="t.y"
          />
          <text
            class="chart-text"
            text-anchor="end"
            [attr.x]="v.left - 8"
            [attr.y]="t.y"
            dy="0.32em"
          >
            {{ t.text }}
          </text>
        }
        @for (l of v.labels; track l.i) {
          <text
            class="chart-text"
            [attr.text-anchor]="l.anchor"
            [attr.x]="l.x"
            [attr.y]="v.height - 4"
          >
            {{ l.text }}
          </text>
        }
        @for (b of v.bands; track $index) {
          <path class="chart-range" [class]="v.bandClass" [attr.d]="b" />
        }
        @if (v.reference; as r) {
          <line
            class="chart-ref"
            [attr.x1]="v.left"
            [attr.x2]="v.right"
            [attr.y1]="r.y"
            [attr.y2]="r.y"
          />
          <text class="chart-text chart-halo" [attr.x]="v.left + 4" [attr.y]="r.textY">
            {{ r.text }}
          </text>
        }
        @if (v.activeX !== null) {
          <line
            class="chart-cross"
            [attr.x1]="v.activeX"
            [attr.x2]="v.activeX"
            [attr.y1]="v.top"
            [attr.y2]="v.bottom"
          />
        }
        @for (s of v.lines; track s.name) {
          <g [class]="s.cls">
            @if (area() && $first) {
              @for (a of s.areas; track $index) {
                <path class="chart-area" [attr.d]="a" />
              }
            }
            <path class="chart-line" pathLength="1" [attr.d]="s.path" />
            @if (s.ahead) {
              <path class="chart-line chart-line-ahead" [attr.d]="s.ahead" />
            }
            @for (d of s.dots; track $index) {
              <circle class="chart-dot" [attr.cx]="d.x" [attr.cy]="d.y" r="4" />
            }
          </g>
          @if (v.named && s.end) {
            <text
              class="chart-text chart-name"
              [attr.x]="v.right + 12"
              [attr.y]="s.end.y"
              dy="0.32em"
            >
              {{ s.name }}
            </text>
          }
        }
      </svg>
    </sg-chart-frame>
  `,
})
export class LineChart extends ChartBase {
  /** Fills lightly under the first line. Use it for one series that starts at zero. */
  readonly area = input(false, { transform: booleanAttribute });
  /** Lets the scale start near the lowest value. Use it when small changes matter, and say so. */
  readonly cropped = input(false, { transform: booleanAttribute });

  /** A range round the line: what is normal, or how sure a forecast is. */
  readonly band = input<ChartBand | null>(null);
  /** The label the forecast starts from, usually the latest real one. The first line is dashed after it. */
  readonly forecastFrom = input<string | null>(null);

  /** Where the forecast starts, or -1 for none. */
  private readonly turn = computed(() => {
    const from = this.forecastFrom();
    return from === null ? -1 : this.labels().indexOf(from);
  });
  override readonly start = computed(() => (this.turn() < 0 ? this.count() - 1 : this.turn()));

  override readonly legend = computed<ChartKey[]>(() => {
    const band = this.band();
    const cls = this.drawn()[0]?.cls ?? 'chart-c1';
    const extra: ChartKey[] = [
      ...(this.turn() < 0 ? [] : [{ name: 'Forecast', cls, mark: 'dash' as const }]),
      ...(band ? [{ name: band.name, cls, mark: 'band' as const }] : []),
    ];
    const several = this.series().length > 1 || extra.length > 0;
    return several && !this.view().named ? [...this.keys('line'), ...extra] : extra;
  });

  override titleOf(index: number): string {
    const ahead = this.turn() >= 0 && index > this.turn();
    return super.titleOf(index) + (ahead ? ' (forecast)' : '');
  }
  override rowsOf(index: number): ChartReading[] {
    const rows = super.rowsOf(index);
    const band = this.band();
    const low = band?.low[index] ?? null;
    const high = band?.high[index] ?? null;
    if (band && low !== null && high !== null) {
      rows.splice(this.series().length, 0, {
        name: band.name,
        value: `${this.text(low)} to ${this.text(high)}`,
      });
    }
    return rows;
  }
  override readonly columns = computed<TableColumn[]>(() => {
    const band = this.band();
    const own = this.baseColumns();
    if (!band) return own;
    const number = { kind: 'number' as const, format: this.format() };
    return [
      ...own,
      { key: 'low', label: `${band.name}, from`, ...number },
      { key: 'high', label: `${band.name}, to`, ...number },
    ];
  });
  override readonly rows = computed<TableRow[]>(() => {
    const band = this.band();
    return this.baseRows().map((row, i) => ({
      ...row,
      label: this.titleOf(i),
      low: band?.low[i] ?? null,
      high: band?.high[i] ?? null,
    }));
  });

  readonly anchor = computed(() => ({ x: this.view().activeX ?? 0, y: this.view().top }));

  protected readonly view = computed(() => {
    const { width, height } = this.box();
    const labels = this.labels();
    const drawn = this.drawn();
    const ref = this.reference();
    const active = this.active();
    const n = labels.length;

    const all = drawn.flatMap((s) => s.values.filter((v): v is number => v !== null));
    if (ref) all.push(ref.value);
    const band = this.band();
    const turn = this.turn();
    if (band) all.push(...[...band.low, ...band.high].filter((v): v is number => v !== null));
    if (!this.cropped()) all.push(0);
    if (!all.length) all.push(0);
    const top = 12;
    const bottom = height - 28;
    const values = niceTicks(
      Math.min(...all),
      Math.max(...all),
      Math.max(2, Math.round((bottom - top) / 56)),
    );
    const low = values[0];
    const high = values[values.length - 1];
    const texts = this.axisText(values);
    const left = Math.ceil(Math.max(...texts.map(labelWidth))) + 8;
    const yOf = (v: number) => round(position(v, low, high, bottom, top));

    // Name each line at its end when there is room and the ends are apart. Otherwise use a key.
    const last = drawn.map((s) => s.values[n - 1] ?? null);
    const ends = last
      .filter((v): v is number => v !== null)
      .map(yOf)
      .sort((a, b) => a - b);
    const nameWidth = Math.max(0, ...drawn.map((s) => labelWidth(s.name))) + 12;
    const named =
      drawn.length > 1 &&
      drawn.length <= 4 &&
      ends.length === drawn.length &&
      width >= 440 &&
      nameWidth < width / 4 &&
      ends.every((y, i) => i === 0 || y - ends[i - 1] >= 16);
    const right = Math.max(left + 1, width - (named ? nameWidth : 8));
    const xOf = (i: number) =>
      round(n > 1 ? position(i, 0, n - 1, left, right) : (left + right) / 2);

    // Show as many labels as fit, always with the latest.
    const widest = Math.max(0, ...labels.map(labelWidth));
    const slot = n > 1 ? (right - left) / (n - 1) : right - left;
    const every = Math.max(1, Math.ceil((widest * (n > 2 ? 1.5 : 1) + 12) / slot));

    const lines = drawn.map((s, k) => {
      const points = labels.map((_, i) => {
        const v = s.values[i] ?? null;
        return v === null ? null : { x: xOf(i), y: yOf(v) };
      });
      // A reading with gaps on both sides has no line to show it, so it gets a dot.
      const alone = points.filter((p, i) => p && !points[i - 1] && !points[i + 1]);
      const shown = active === null ? points[turn < 0 ? n - 1 : turn] : points[active];
      const runs: { x: number; y: number }[][] = [[]];
      for (const p of points) {
        if (p) runs[runs.length - 1].push(p);
        else runs.push([]);
      }
      const base = yOf(Math.max(low, Math.min(high, 0)));
      return {
        name: s.name,
        cls: s.cls,
        path: linePath(k === 0 && turn >= 0 ? points.slice(0, turn + 1) : points),
        ahead: k === 0 && turn >= 0 ? linePath(points.slice(turn)) : '',
        areas: runs
          .filter((r) => r.length > 1)
          .map((r) => `${linePath(r)}L${r[r.length - 1].x} ${base}L${r[0].x} ${base}Z`),
        dots: [...alone, shown].filter((p): p is { x: number; y: number } => !!p),
        end: points[n - 1],
      };
    });

    // The band's outline: along the high values, then back along the low ones, for each unbroken run.
    const bands: string[] = [];
    let run: { x: number; low: number; high: number }[] = [];
    for (let i = 0; band && i <= n; i++) {
      const low = band.low[i] ?? null;
      const high = band.high[i] ?? null;
      if (i < n && low !== null && high !== null) {
        run.push({ x: xOf(i), low: yOf(low), high: yOf(high) });
      } else {
        if (run.length > 1) {
          const there = run.map((p) => `${p.x} ${p.high}`);
          const back = run.map((p) => `${p.x} ${p.low}`).reverse();
          bands.push(`M${[...there, ...back].join('L')}Z`);
        }
        run = [];
      }
    }

    return {
      bands,
      bandClass: drawn[0]?.cls ?? 'chart-c1',
      viewBox: `0 0 ${width} ${height}`,
      height,
      top,
      bottom,
      left,
      right,
      named,
      lines,
      ticks: values.map((value, i) => ({ value, text: texts[i], y: yOf(value) })),
      labels: labels
        .map((text, i) => ({
          i,
          text,
          x: xOf(i),
          anchor: n === 1 ? 'middle' : i === n - 1 ? 'end' : i === 0 ? 'start' : 'middle',
        }))
        .filter(({ i }) => (n - 1 - i) % every === 0),
      reference: ref && {
        y: yOf(ref.value),
        textY: yOf(ref.value) < top + 16 ? yOf(ref.value) + 16 : yOf(ref.value) - 6,
        text: `${ref.name} ${this.text(ref.value)}`,
      },
      activeX: active === null || active >= n ? null : xOf(active),
    };
  });

  indexAt(x: number): number {
    const { left, right } = this.view();
    return Math.round(position(x, left, right, 0, this.labels().length - 1));
  }
}
