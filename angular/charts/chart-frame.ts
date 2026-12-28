import {
  ApplicationRef,
  ChangeDetectionStrategy,
  DOCUMENT,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import type { ChartBase } from './chart-base';
import { DataTable, type TableColumn, type TableRow } from './data-table';

/** The width of A4 paper inside the margins that report.css sets, in CSS pixels. */
const PAPER = 673;

/**
 * What goes round every chart with axes: heading, key, tooltip, table view, and reading by pointer,
 * touch and keyboard. The line and bar charts use it; a new chart type can use it the same way.
 */
@Component({
  selector: 'sg-chart-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DataTable],
  host: { style: 'display: contents' },
  template: `
    @let c = chart();
    <figure class="chart" [class]="'chart-' + c.size()" [attr.aria-busy]="c.loading() || null">
      <figcaption class="chart-head">
        <div class="chart-titles">
          @switch (c.level()) {
            @case (2) {
              <h2 class="chart-title">{{ c.heading() }}</h2>
            }
            @case (3) {
              <h3 class="chart-title">{{ c.heading() }}</h3>
            }
            @case (4) {
              <h4 class="chart-title">{{ c.heading() }}</h4>
            }
          }
          @if (c.note()) {
            <p class="chart-note">{{ c.note() }}</p>
          }
        </div>
        @if (!c.hideTable() && c.hasData()) {
          <button
            type="button"
            class="icon-button icon-button-expand chart-toggle"
            (click)="table.set(!table())"
          >
            <svg class="icon" aria-hidden="true" focusable="false">
              <use [attr.href]="'icons.svg#' + (table() ? 'chart' : 'table')"></use>
            </svg>
            <span class="icon-button-label"
              >{{ table() ? 'Chart' : 'Table'
              }}<span class="sr-only"> view of {{ c.heading() }}</span></span
            >
          </button>
        }
      </figcaption>
      @if (!c.hasData()) {
        <p class="chart-empty">{{ c.empty() }}</p>
      } @else if (table()) {
        <sg-data-table [caption]="c.heading()" [columns]="columns()" [rows]="rows()" size="s" />
      } @else {
        @if (c.showLegend()) {
          <ul class="chart-legend" role="list">
            @for (s of c.drawn(); track s.name) {
              <li>
                <span class="chart-key" [class]="[s.cls, 'chart-key-' + c.mark]"></span>{{ s.name }}
              </li>
            }
          </ul>
        }
        <div
          #plot
          class="chart-plot"
          role="slider"
          tabindex="0"
          [attr.aria-label]="c.heading() + '. Use the arrow keys to read each value.'"
          [attr.aria-orientation]="c.direction() === 'down' ? 'vertical' : 'horizontal'"
          aria-valuemin="1"
          [attr.aria-valuemax]="c.labels().length"
          [attr.aria-valuenow]="current() + 1"
          [attr.aria-valuetext]="c.describe(current())"
          (focus)="onFocus()"
          (blur)="c.active.set(null)"
          (keydown)="onKey($event)"
          (pointerdown)="onPointer($event)"
          (pointermove)="onPointer($event)"
          (pointerleave)="onLeave($event)"
        >
          <ng-content />
          @if (reading(); as r) {
            <div
              class="chart-tooltip"
              [class.is-left]="r.left"
              [class.is-up]="r.up"
              [style.left.px]="r.x"
              [style.top.px]="r.y"
            >
              <p class="chart-tooltip-title">{{ r.label }}</p>
              @for (row of r.rows; track row.name) {
                <p class="chart-tooltip-row">
                  <span class="chart-key chart-key-line" [class]="row.cls"></span>
                  <b>{{ row.value }}</b>
                  <span>{{ row.name }}</span>
                </p>
              }
            </div>
          }
        </div>
      }
    </figure>
  `,
})
export class ChartFrame {
  readonly chart = input.required<ChartBase>();
  private readonly app = inject(ApplicationRef);
  private readonly window = inject(DOCUMENT).defaultView;
  protected readonly table = signal(false);
  private readonly plot = viewChild<ElementRef<HTMLElement>>('plot');

  /** The label a screen reader hears: the one being read, or the latest. */
  protected readonly current = computed(() => {
    const last = this.chart().labels().length - 1;
    return Math.min(this.chart().active() ?? last, last);
  });

  protected readonly reading = computed(() => {
    const c = this.chart();
    const i = c.active();
    if (i === null || i >= c.labels().length) return null;
    const { x, y } = c.anchor();
    const ref = c.reference();
    return {
      x,
      y,
      left: x > c.box().width / 2,
      up: y > c.box().height / 2,
      label: c.labels()[i],
      rows: [
        ...c.drawn().map((s) => ({ name: s.name, cls: s.cls, value: c.text(s.values[i]) })),
        ...(ref ? [{ name: ref.name, cls: 'chart-ref-key', value: c.text(ref.value) }] : []),
      ],
    };
  });

  protected readonly columns = computed<TableColumn[]>(() => {
    const c = this.chart();
    const ref = c.reference();
    return [
      { key: 'label', label: c.labelName() },
      ...c.series().map((s, i) => ({
        key: 's' + i,
        label: s.name,
        kind: 'number' as const,
        format: c.format(),
      })),
      ...(ref
        ? [{ key: 'ref', label: ref.name, kind: 'number' as const, format: c.format() }]
        : []),
    ];
  });
  protected readonly rows = computed<TableRow[]>(() => {
    const c = this.chart();
    return c.labels().map((label, i) => ({
      label,
      ref: c.reference()?.value ?? null,
      ...Object.fromEntries(c.series().map((s, n) => ['s' + n, s.values[i] ?? null])),
    }));
  });

  constructor() {
    // Draw at the real size of the box, so text and lines are never stretched.
    effect((onCleanup) => {
      const el = this.plot()?.nativeElement;
      if (!el || typeof ResizeObserver === 'undefined') return;
      const chart = this.chart();
      const observer = new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        if (width && height) chart.box.set({ width, height });
      });
      observer.observe(el);

      // Paper is narrower than the screen. Draw again for its width, so the text stays readable.
      const before = () => {
        const page = (el.closest('.report') ?? el.ownerDocument.body).clientWidth;
        const { width, height } = el.getBoundingClientRect();
        chart.active.set(null);
        chart.box.set({ width: Math.round(width * (PAPER / page)), height: height * 0.8 });
        this.app.tick();
      };
      const after = () => {
        const { width, height } = el.getBoundingClientRect();
        if (width && height) chart.box.set({ width, height });
      };
      this.window?.addEventListener('beforeprint', before);
      this.window?.addEventListener('afterprint', after);
      onCleanup(() => {
        observer.disconnect();
        this.window?.removeEventListener('beforeprint', before);
        this.window?.removeEventListener('afterprint', after);
      });
    });
  }

  protected onFocus(): void {
    if (this.chart().active() === null) this.chart().active.set(this.current());
  }

  protected onKey(event: KeyboardEvent): void {
    const c = this.chart();
    const last = c.labels().length - 1;
    const down = c.direction() === 'down';
    let to: number;
    switch (event.key) {
      case 'ArrowRight':
        to = this.current() + 1;
        break;
      case 'ArrowLeft':
        to = this.current() - 1;
        break;
      case 'ArrowUp':
        to = this.current() + (down ? -1 : 1);
        break;
      case 'ArrowDown':
        to = this.current() + (down ? 1 : -1);
        break;
      case 'Home':
        to = 0;
        break;
      case 'End':
        to = last;
        break;
      case 'Escape':
        c.active.set(null);
        return;
      default:
        return;
    }
    event.preventDefault();
    c.active.set(Math.max(0, Math.min(last, to)));
  }

  protected onPointer(event: PointerEvent): void {
    const c = this.chart();
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const i = c.indexAt(event.clientX - box.left, event.clientY - box.top);
    c.active.set(Math.max(0, Math.min(c.labels().length - 1, i)));
  }

  protected onLeave(event: PointerEvent): void {
    // After a tap the tooltip stays until the next tap elsewhere, which moves the focus away.
    if (event.pointerType !== 'touch') this.chart().active.set(null);
  }
}
