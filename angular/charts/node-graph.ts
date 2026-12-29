import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ChartCore, type ChartReading } from './chart-core';
import { ChartFrame } from './chart-frame';
import type { TableColumn } from './data-table';
import { layoutNodes } from './node-layout';
import { nearest, placeLabels, position, round } from './scale';

/**
 * A node graph: what connects to what, such as people, pages or systems. More links make a bigger
 * node. Best with up to about 40 nodes.
 * <sg-node-graph heading="How the systems connect" [nodes]="['Site', 'Orders', 'Stock']"
 *   [links]="[['Site', 'Orders'], ['Orders', 'Stock']]" />
 */
@Component({
  selector: 'sg-node-graph',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartFrame],
  template: `
    <sg-chart-frame [chart]="this">
      @let v = view();
      <svg class="chart-svg" [attr.viewBox]="v.viewBox" aria-hidden="true" focusable="false">
        @for (l of v.links; track $index) {
          <line
            class="chart-link"
            [class.is-lit]="l.lit"
            [class.is-dim]="l.dim"
            [attr.x1]="l.x1"
            [attr.y1]="l.y1"
            [attr.x2]="l.x2"
            [attr.y2]="l.y2"
          />
        }
        @for (d of v.dots; track d.text) {
          <circle
            class="chart-dot"
            [class]="d.cls"
            [class.is-dim]="d.dim"
            [attr.cx]="d.x"
            [attr.cy]="d.y"
            [attr.r]="d.r"
          />
        }
        @for (d of v.dots; track d.text) {
          @if (d.label; as l) {
            <text
              class="chart-text chart-name chart-halo"
              [class.is-dim]="d.dim"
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
export class NodeGraph extends ChartCore {
  /** The name of each node. Names must be different from each other. */
  readonly nodes = input.required<readonly string[]>();
  /** Pairs of names. A pair with a name that isn't in nodes is left out. */
  readonly links = input.required<readonly (readonly [string, string])[]>();
  /** The node to pick out. It keeps the colour and the others go grey. */
  readonly highlight = input<string | null>(null);
  /** What the nodes are, for the table view: "System". */
  readonly nodeName = input('Name');

  readonly count = computed(() => this.nodes().length);
  private readonly pairs = computed(() => {
    const index = new Map(this.nodes().map((name, i) => [name, i]));
    const seen = new Set<string>();
    return this.links().flatMap(([from, to]) => {
      const a = index.get(from);
      const b = index.get(to);
      if (a === undefined || b === undefined || a === b) return [];
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (seen.has(key)) return [];
      seen.add(key);
      return [[a, b] as const];
    });
  });
  /** For each node, the nodes it links to. */
  private readonly linked = computed(() => {
    const linked = this.nodes().map(() => [] as number[]);
    for (const [a, b] of this.pairs()) {
      linked[a].push(b);
      linked[b].push(a);
    }
    return linked;
  });
  // Worked out once for the data, not again for every size or hover.
  private readonly layout = computed(() => layoutNodes(this.count(), this.pairs()));

  protected readonly view = computed(() => {
    const { width, height } = this.box();
    const names = this.nodes();
    const linked = this.linked();
    const highlight = this.highlight();
    const active = this.active();
    const small = this.size() === 's' ? 4 : 5;
    const most = Math.max(1, ...linked.map((l) => l.length));
    const side = Math.min(56, width / 6);

    const dots = this.layout().map((p, i) => ({
      i,
      text: names[i],
      x: round(position(p.x, 0, 1, side, width - side)),
      y: round(position(p.y, 0, 1, 18, height - 18)),
      r: round(small + small * Math.sqrt(linked[i].length / most)),
      cls: highlight !== null && names[i] !== highlight ? 'chart-c0' : 'chart-c1',
      dim: active !== null && active !== i && !linked[active]?.includes(i),
    }));
    const lines = this.pairs().map(([a, b]) => ({
      x1: dots[a].x,
      y1: dots[a].y,
      x2: dots[b].x,
      y2: dots[b].y,
    }));
    // Names go to the picked-out node first, then to the ones with the most links.
    const order = [...dots].sort(
      (a, b) =>
        Number(b.text === highlight) - Number(a.text === highlight) ||
        linked[b.i].length - linked[a.i].length,
    );
    const placed = placeLabels(order, { left: 0, right: width, top: 0, bottom: height }, [], lines);
    const labels = new Map(order.map((d, k) => [d.i, placed[k]]));
    return {
      viewBox: `0 0 ${width} ${height}`,
      dots: dots.map((d) => ({ ...d, label: labels.get(d.i) ?? null })),
      links: this.pairs().map(([a, b], i) => {
        const lit = active === a || active === b;
        return { ...lines[i], lit, dim: active !== null && !lit };
      }),
    };
  });
  readonly anchor = computed(() => {
    const d = this.view().dots[this.active() ?? 0];
    if (!d) return { x: 0, y: 0 };
    const up = d.y > this.box().height / 2;
    return { x: d.x, y: up ? d.y - d.r - 6 : d.y + d.r + 6, up };
  });

  private namesOf(index: number): string {
    const linked = this.linked()[index];
    return linked.map((i) => this.nodes()[i]).join(', ');
  }
  titleOf(index: number): string {
    return this.nodes()[index];
  }
  rowsOf(index: number): ChartReading[] {
    const count = this.linked()[index].length;
    if (!count) return [{ name: 'links', value: this.text(0) }];
    return [
      {
        name: `${count === 1 ? 'link' : 'links'}: ${this.namesOf(index)}`,
        value: this.text(count),
      },
    ];
  }
  override describe(index: number): string {
    const [row] = this.rowsOf(index);
    return `${this.titleOf(index)}: ${row.value} ${row.name}`;
  }
  readonly columns = computed<TableColumn[]>(() => [
    { key: 'name', label: this.nodeName() },
    { key: 'count', label: 'Links', kind: 'number' },
    { key: 'to', label: 'Linked to' },
  ]);
  readonly rows = computed(() =>
    this.nodes().map((name, i) => ({
      name,
      count: this.linked()[i].length,
      to: this.namesOf(i) || 'Nothing',
    })),
  );

  indexAt(x: number, y: number): number {
    return nearest(this.view().dots, x, y);
  }
}
