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

/**
 * Before and after: the gap between two readings for each item. Give it two series, the earlier
 * one first with compare: true.
 * <sg-before-after-chart heading="Every page got faster" [labels]="pages"
 *   [series]="[{ name: 'May', values: may, compare: true }, { name: 'June', values: june }]" />
 */
@Component({
  selector: 'sg-before-after-chart',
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
          <line class="chart-grid" [attr.x1]="t.x" [attr.x2]="t.x" y1="4" [attr.y2]="v.bottom" />
          <text class="chart-text" text-anchor="middle" [attr.x]="t.x" [attr.y]="v.height - 6">
            {{ t.text }}
          </text>
        }
        @if (v.reference; as r) {
          <line class="chart-ref" [attr.x1]="r.x" [attr.x2]="r.x" y1="4" [attr.y2]="v.bottom" />
          <text
            class="chart-text chart-halo"
            y="14"
            [attr.x]="r.x + (r.flip ? -6 : 6)"
            [attr.text-anchor]="r.flip ? 'end' : 'start'"
          >
            {{ r.text }}
          </text>
        }
        @for (row of v.items; track row.i) {
          <text
            class="chart-text"
            text-anchor="end"
            [attr.x]="v.left - 16"
            [attr.y]="row.y"
            dy="0.32em"
          >
            {{ row.label }}
          </text>
          @if (row.gap; as g) {
            <line
              class="chart-gap"
              [attr.x1]="g.x1"
              [attr.x2]="g.x2"
              [attr.y1]="row.y"
              [attr.y2]="row.y"
            />
          }
          @for (d of row.dots; track d.cls) {
            <circle
              class="chart-dot"
              [class]="d.cls"
              [attr.cx]="d.x"
              [attr.cy]="row.y"
              [attr.r]="v.r"
            />
          }
          @for (t of row.values; track $index) {
            <text
              class="chart-text chart-value"
              [attr.text-anchor]="t.anchor"
              [attr.x]="t.x"
              [attr.y]="row.y"
              dy="0.32em"
            >
              {{ t.text }}
            </text>
          }
        }
      </svg>
    </sg-chart-frame>
  `,
})
export class BeforeAfterChart extends ChartBase {
  /** Writes both numbers beside their dots, in place of the scale. */
  readonly values = input(false, { transform: booleanAttribute });

  override readonly direction = () => 'down' as const;
  override readonly start = () => 0;
  override readonly legend = computed(() => this.keys('bar'));
  readonly anchor = computed(() => {
    const v = this.view();
    const row = v.items[this.active() ?? 0];
    const x = Math.max(v.left, ...(row?.dots.map((d) => d.x) ?? []));
    return { x: Math.min(x, this.box().width * 0.6), y: row?.y ?? 0 };
  });

  protected readonly view = computed(() => {
    const { width, height } = this.box();
    const labels = this.labels();
    const drawn = this.drawn().slice(0, 2);
    const ref = this.reference();
    const active = this.active();
    const written = this.values();

    const all = drawn.flatMap((s) => s.values.filter((v): v is number => v !== null));
    if (ref) all.push(ref.value);
    const min = all.length ? Math.min(...all) : 0;
    const max = all.length ? Math.max(...all) : 1;
    const names = Math.max(0, ...labels.map(labelWidth));
    const room = written ? Math.max(0, ...all.map((v) => labelWidth(this.text(v)))) + 14 : 0;
    const count = Math.max(2, Math.round((width - names) / 110));
    const ticks = written && min !== max ? [min, max] : niceTicks(min, max, count);
    const texts = this.axisText(ticks);
    const r = this.size() === 's' ? 5 : 6;

    const left = Math.ceil(Math.min(names, width * 0.4)) + 16;
    const edge = Math.max(r, room, written ? 0 : labelWidth(texts[texts.length - 1]) / 2);
    const from = left + Math.max(r, room);
    const to = Math.max(from + 1, width - edge);
    const bottom = height - (written ? 4 : 24);
    const xOf = (v: number) => round(position(v, ticks[0], ticks[ticks.length - 1], from, to));
    const slot = (bottom - 4) / Math.max(1, labels.length);
    const cut = Math.floor((left - 16) / 7.6);

    return {
      viewBox: `0 0 ${width} ${height}`,
      height,
      left,
      bottom,
      slot,
      r,
      ticks: written ? [] : ticks.map((value, i) => ({ value, text: texts[i], x: xOf(value) })),
      reference: ref && {
        x: xOf(ref.value),
        flip: xOf(ref.value) > width / 2,
        text: `${ref.name} ${this.text(ref.value)}`,
      },
      band:
        active === null || active >= labels.length
          ? null
          : { x: left - 8, y: 4 + slot * active, w: width - left + 8, h: slot },
      items: labels.map((text, i) => {
        const dots = drawn.flatMap((s) => {
          const value = s.values[i] ?? null;
          return value === null ? [] : [{ cls: s.cls, value, x: xOf(value) }];
        });
        const across = [...dots].sort((a, b) => a.x - b.x);
        const two = across.length === 2;
        return {
          i,
          label: text.length > cut ? text.slice(0, Math.max(1, cut - 1)) + '…' : text,
          y: round(4 + slot * (i + 0.5)),
          dots,
          gap: two ? { x1: across[0].x, x2: across[1].x } : null,
          values: written
            ? across.map((d, k) => ({
                text: this.text(d.value),
                x: d.x + (two && k === 0 ? -r - 6 : r + 6),
                anchor: two && k === 0 ? 'end' : 'start',
              }))
            : [],
        };
      }),
    };
  });

  indexAt(_x: number, y: number): number {
    return Math.floor((y - 4) / this.view().slot);
  }
}
