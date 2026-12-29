import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { ChartBase } from './chart-base';
import { ChartFrame } from './chart-frame';
import { labelWidth, niceTicks, position, round } from './scale';

interface Bar {
  key: string;
  cls: string;
  x: number;
  y: number;
  w: number;
  h: number;
  square: boolean;
}

/** How far a bar runs on behind the zero line. That part is cut off, so only its far end is rounded. */
const HIDDEN = 12;
/** The gap between bars that touch. */
const GAP = 2;

/**
 * A bar chart: compares amounts. Use across for long names or a ranking.
 * <sg-bar-chart heading="Visits by channel" across [labels]="channels" [series]="[{ name: 'Visits', values }]" />
 */
@Component({
  selector: 'sg-bar-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartFrame],
  template: `
    <sg-chart-frame [chart]="this">
      @let v = view();
      <svg class="chart-svg" [attr.viewBox]="v.viewBox" aria-hidden="true" focusable="false">
        @if (v.band; as b) {
          <rect
            class="chart-band"
            [attr.x]="b.x"
            [attr.y]="b.y"
            [attr.width]="b.w"
            [attr.height]="b.h"
          />
        }
        @for (t of v.ticks; track t.value) {
          <line
            class="chart-grid"
            [attr.x1]="t.x1"
            [attr.x2]="t.x2"
            [attr.y1]="t.y1"
            [attr.y2]="t.y2"
          />
          <text
            class="chart-text"
            [attr.text-anchor]="across() ? 'middle' : 'end'"
            [attr.x]="t.tx"
            [attr.y]="t.ty"
            dy="0.32em"
          >
            {{ t.text }}
          </text>
        }
        <!-- Bars above and below zero sit in their own window, which cuts them square at zero. -->
        <svg
          class="chart-bars"
          [attr.x]="v.plus.x"
          [attr.y]="v.plus.y"
          [attr.width]="v.plus.w"
          [attr.height]="v.plus.h"
        >
          <g [class]="across() ? 'chart-grow-right' : 'chart-grow-up'">
            @for (b of v.plus.bars; track b.key) {
              <rect
                class="chart-bar"
                [class]="b.cls"
                [class.is-square]="b.square"
                [attr.x]="b.x"
                [attr.y]="b.y"
                [attr.width]="b.w"
                [attr.height]="b.h"
              />
            }
          </g>
        </svg>
        <svg
          class="chart-bars"
          [attr.x]="v.minus.x"
          [attr.y]="v.minus.y"
          [attr.width]="v.minus.w"
          [attr.height]="v.minus.h"
        >
          <g [class]="across() ? 'chart-grow-left' : 'chart-grow-down'">
            @for (b of v.minus.bars; track b.key) {
              <rect
                class="chart-bar"
                [class]="b.cls"
                [class.is-square]="b.square"
                [attr.x]="b.x"
                [attr.y]="b.y"
                [attr.width]="b.w"
                [attr.height]="b.h"
              />
            }
          </g>
        </svg>
        <line
          class="chart-axis"
          [attr.x1]="v.zero.x1"
          [attr.x2]="v.zero.x2"
          [attr.y1]="v.zero.y1"
          [attr.y2]="v.zero.y2"
        />
        @for (l of v.labels; track l.i) {
          <text
            class="chart-text"
            [attr.text-anchor]="across() ? 'end' : 'middle'"
            [attr.x]="l.x"
            [attr.y]="l.y"
            dy="0.32em"
          >
            {{ l.text }}
          </text>
        }
        @if (v.reference; as r) {
          <line
            class="chart-ref"
            [attr.x1]="r.x1"
            [attr.x2]="r.x2"
            [attr.y1]="r.y1"
            [attr.y2]="r.y2"
          />
          <text
            class="chart-text chart-halo"
            [attr.text-anchor]="r.anchor"
            [attr.x]="r.tx"
            [attr.y]="r.ty"
          >
            {{ r.text }}
          </text>
        }
        @for (t of v.values; track $index) {
          <text
            class="chart-text chart-value"
            [attr.text-anchor]="t.anchor"
            [attr.x]="t.x"
            [attr.y]="t.y"
            dy="0.32em"
          >
            {{ t.text }}
          </text>
        }
      </svg>
    </sg-chart-frame>
  `,
})
export class BarChart extends ChartBase {
  /** Lays the bars on their side, with the names on the left. */
  readonly across = input(false, { transform: booleanAttribute });
  /** Stacks the series into one bar per label, to show parts of a total. */
  readonly stacked = input(false, { transform: booleanAttribute });
  /** Writes each value at the end of its bar. For one series only. */
  readonly values = input(false, { transform: booleanAttribute });
  /** The label to pick out. Its bar keeps the colour and the others go grey. One series only. */
  readonly highlight = input<string | null>(null);

  override readonly direction = computed(() =>
    this.across() ? ('down' as const) : ('across' as const),
  );
  override readonly legend = computed(() => (this.series().length > 1 ? this.keys('bar') : []));
  readonly anchor = computed(() => this.view().anchor);

  protected readonly view = computed(() => {
    const { width, height } = this.box();
    const across = this.across();
    const stacked = this.stacked() && this.series().length > 1;
    const labels = this.labels();
    const drawn = this.drawn();
    const ref = this.reference();
    const active = this.active();
    const n = Math.max(1, labels.length);
    const single = drawn.length === 1;
    const showValues = this.values() && single;

    // The scale always includes zero: a bar's length is its value.
    const all: number[] = [0];
    if (ref) all.push(ref.value);
    labels.forEach((_, i) => {
      const column = drawn.map((s) => s.values[i] ?? 0);
      if (stacked) {
        all.push(column.filter((v) => v > 0).reduce((a, b) => a + b, 0));
        all.push(column.filter((v) => v < 0).reduce((a, b) => a + b, 0));
      } else all.push(...column);
    });

    const names = Math.max(0, ...labels.map(labelWidth));
    const valueTexts = labels.map((_, i) => this.text(drawn[0]?.values[i]));
    const valueRoom = showValues ? Math.max(...valueTexts.map(labelWidth), 0) + 8 : 0;
    const hasMinus = Math.min(...all) < 0;

    // The plot's edges. The value axis runs from "from" (lowest) to "to" (highest).
    const top = across ? 4 : 12;
    const bottom = height - (across && showValues ? 4 : 28);
    const count = Math.max(2, Math.round(across ? (width - names) / 110 : (bottom - top) / 56));
    // Without a scale to show, the longest bar can use all the room.
    const ticks =
      showValues && Math.min(...all) !== Math.max(...all)
        ? [Math.min(...all), Math.max(...all)]
        : niceTicks(Math.min(...all), Math.max(...all), count);
    const texts = this.axisText(ticks);
    const left = across
      ? Math.ceil(Math.min(names, width * 0.4)) + 12
      : showValues
        ? 0
        : Math.ceil(Math.max(...texts.map(labelWidth))) + 8;
    const lastTick = showValues ? 0 : labelWidth(texts[texts.length - 1]) / 2;
    const right = Math.max(left + 1, width - (across ? Math.max(valueRoom, lastTick, 4) : 0));
    const low = ticks[0];
    const high = ticks[ticks.length - 1];
    const minusRoom = showValues && hasMinus ? (across ? valueRoom : 16) : 0;
    const from = across ? left + minusRoom : bottom - minusRoom;
    const to = across ? right : top + (showValues ? 12 : 0);
    const at = (v: number) => round(position(v, low, high, from, to));
    const zero = at(0);

    // Each label gets an equal slot. Bars fill part of it, up to a limit, and the rest is air.
    const start = across ? top : left;
    const slot = ((across ? bottom : right) - start) / n;
    const groups = stacked ? 1 : Math.max(1, drawn.length);
    const limit = this.size() === 's' ? 16 : 24;
    const thick = Math.max(1, Math.min(limit, (slot * 0.72 - GAP * (groups - 1)) / groups));
    const group = thick * groups + GAP * (groups - 1);

    const plusBars: Bar[] = [];
    const minusBars: Bar[] = [];
    const high1 = this.highlight();
    labels.forEach((label, i) => {
      const lead = start + slot * i + (slot - group) / 2;
      let up = 0;
      let down = 0;
      const lastUp = drawn.map((s) => (s.values[i] ?? 0) > 0).lastIndexOf(true);
      const lastDown = drawn.map((s) => (s.values[i] ?? 0) < 0).lastIndexOf(true);
      drawn.forEach((s, k) => {
        const value = s.values[i] ?? null;
        if (!value) return;
        const plus = value > 0;
        const base = stacked ? (plus ? up : down) : 0;
        if (plus) up += value;
        else down += value;
        const a = at(base);
        const b = at(base + value);
        const first = base === 0;
        const end = !stacked || k === (plus ? lastUp : lastDown);
        // Distance from zero to the near and far ends of this bar, leaving a gap between parts.
        const near = Math.abs(a - zero) + (first ? 0 : GAP);
        const far = Math.max(near + 1, Math.abs(b - zero));
        const length = far - near + (first ? HIDDEN : 0);
        const offset = round(lead + (stacked ? 0 : k * (thick + GAP)) - start);
        const window = Math.abs((plus ? to : from) - zero);
        // Where the bar starts inside its window, measured from the window's top or left.
        const along = round(across === plus ? near - (first ? HIDDEN : 0) : window - far);
        const cls = high1 !== null && single && label !== high1 ? 'chart-c0' : s.cls;
        (plus ? plusBars : minusBars).push({
          key: `${i}-${k}`,
          cls,
          x: across ? along : offset,
          y: across ? offset : along,
          w: round(across ? length : thick),
          h: round(across ? thick : length),
          square: !end,
        });
      });
    });

    const widest = names + 8;
    const every = across
      ? Math.max(1, Math.ceil(16 / slot))
      : Math.max(1, Math.ceil(widest / slot));
    const middle = (i: number) => round(start + slot * (i + 0.5));
    const cut = Math.floor((left - 12) / 7.6);

    const plusSize = Math.abs(to - zero);
    const minusSize = Math.abs(from - zero);
    const span = (across ? bottom : right) - start;
    const refAt = ref ? at(ref.value) : 0;
    const spare = active !== null && active < labels.length ? active : null;
    const peak = spare === null ? 0 : Math.max(0, ...drawn.map((s) => s.values[spare] ?? 0));

    return {
      viewBox: `0 0 ${width} ${height}`,
      start,
      slot,
      plus: across
        ? { x: zero, y: start, w: plusSize, h: span, bars: plusBars }
        : { x: start, y: zero - plusSize, w: span, h: plusSize, bars: plusBars },
      minus: across
        ? { x: zero - minusSize, y: start, w: minusSize, h: span, bars: minusBars }
        : { x: start, y: zero, w: span, h: minusSize, bars: minusBars },
      zero: across
        ? { x1: zero, x2: zero, y1: top, y2: bottom }
        : { x1: left, x2: right, y1: zero, y2: zero },
      // With the values written on the bars, the scale and its lines would only repeat them.
      ticks: showValues
        ? []
        : ticks.map((value, i) => {
            const p = at(value);
            return across
              ? { value, text: texts[i], x1: p, x2: p, y1: top, y2: bottom, tx: p, ty: height - 10 }
              : { value, text: texts[i], x1: left, x2: right, y1: p, y2: p, tx: left - 8, ty: p };
          }),
      labels: labels
        .map((text, i) => ({
          i,
          text: across && text.length > cut ? text.slice(0, Math.max(1, cut - 1)) + '…' : text,
          x: across ? left - 12 : middle(i),
          y: across ? middle(i) : height - 10,
        }))
        .filter(({ i }) => (labels.length - 1 - i) % every === 0),
      values: showValues
        ? labels.flatMap((_, i) => {
            const v = drawn[0].values[i] ?? null;
            if (v === null) return [];
            // Upright bars only get their numbers when the numbers fit side by side.
            if (!across && labelWidth(valueTexts[i]) > slot - 4) return [];
            const minus = v < 0;
            return across
              ? [
                  {
                    text: valueTexts[i],
                    x: at(v) + (minus ? -6 : 6),
                    y: middle(i),
                    anchor: minus ? 'end' : 'start',
                  },
                ]
              : [
                  {
                    text: valueTexts[i],
                    x: middle(i),
                    y: at(v) + (minus ? 10 : -10),
                    anchor: 'middle',
                  },
                ];
          })
        : [],
      reference: ref && {
        ...(across
          ? { x1: refAt, x2: refAt, y1: top, y2: bottom, ty: top + 10 }
          : {
              x1: left,
              x2: right,
              y1: refAt,
              y2: refAt,
              ty: refAt < top + 16 ? refAt + 16 : refAt - 6,
            }),
        tx: across ? refAt + (refAt > width / 2 ? -6 : 6) : right,
        anchor: across && refAt <= width / 2 ? 'start' : 'end',
        text: `${ref.name} ${this.text(ref.value)}`,
      },
      band:
        spare === null
          ? null
          : across
            ? { x: left, y: start + slot * spare, w: right - left, h: slot }
            : { x: start + slot * spare, y: top, w: slot, h: bottom - top },
      anchor: across
        ? { x: Math.min(at(peak), width * 0.6), y: spare === null ? 0 : middle(spare) }
        : { x: spare === null ? 0 : middle(spare), y: top },
    };
  });

  indexAt(x: number, y: number): number {
    const { start, slot } = this.view();
    return Math.floor(((this.across() ? y : x) - start) / slot);
  }
}
