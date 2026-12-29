import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  BarChart,
  DataTable,
  LineChart,
  Metric,
  ProgressRing,
  percentChange,
  type TableColumn,
  type TableRow,
} from '../../../angular/charts';
import {
  CHANNELS,
  FOLLOW_UP,
  HAPPY,
  HAPPY_BEFORE,
  MONTHS,
  REPLY,
  REPLY_BEFORE,
  SIGN_UPS,
  SIGN_UPS_BEFORE,
  SOLVED,
  VISITORS,
  VISITORS_BEFORE,
  mean,
  sum,
} from '../data/metrics';
import { Icon } from '../shared/icon';

/** An example dashboard: one filter at the top, and everything below it follows. */
@Component({
  selector: 'sg-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BarChart, DataTable, Icon, LineChart, Metric, ProgressRing, RouterLink],
  template: `
    <div class="container section stack-loose stack">
      <header class="report-head">
        <div class="stack">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <ol>
              <li><a routerLink="/examples">Examples</a></li>
              <li><a aria-current="page">Dashboard</a></li>
            </ol>
          </nav>
          <h1>Dashboard</h1>
          <p class="lead">Example figures, {{ period() }} 2026</p>
        </div>
        <div class="button-row">
          <div class="segmented" role="group" aria-label="Period">
            @for (o of options; track o.months) {
              <button
                type="button"
                [attr.aria-pressed]="span() === o.months"
                (click)="span.set(o.months)"
              >
                {{ o.name }}
              </button>
            }
          </div>
          <a class="icon-button icon-button-expand" routerLink="/report">
            <sg-icon name="printer" /><span class="icon-button-label">Report</span>
          </a>
        </div>
      </header>

      <div class="metrics">
        @for (m of metrics(); track m.label) {
          <sg-metric
            [label]="m.label"
            [value]="m.value"
            [format]="m.format"
            [change]="m.change"
            [changeFormat]="m.changeFormat"
            [changeUnit]="m.changeUnit"
            [goodWhen]="m.goodWhen"
            since="last year"
            [trend]="m.trend"
          />
        }
      </div>

      <div class="dashboard">
        <section class="panel-chart is-wide">
          <sg-line-chart
            [level]="2"
            size="l"
            area
            heading="Visitors"
            note="Visitors a month"
            labelName="Month"
            [labels]="months()"
            [series]="visitors()"
            [reference]="{ name: 'Target', value: 40000 }"
          />
        </section>
        <section class="panel-chart">
          <sg-bar-chart
            [level]="2"
            size="l"
            across
            values
            heading="Where they came from"
            note="Visitors by channel"
            labelName="Channel"
            [labels]="channelNames"
            [series]="channelTotals()"
          />
        </section>
        <section class="panel-chart">
          <h2 class="chart-title">Sign-ups goal</h2>
          <div class="ring-panel">
            <sg-progress-ring
              size="l"
              label="Sign-ups against goal"
              [note]="goalNote()"
              [value]="signUps()"
              [max]="goal()"
            />
          </div>
        </section>
        <section class="panel-chart is-wide">
          <sg-bar-chart
            [level]="2"
            stacked
            heading="Requests by outcome"
            note="Requests a month"
            labelName="Month"
            [labels]="months()"
            [series]="requests()"
          />
        </section>
        <section class="panel-chart is-full stack">
          <h2 class="chart-title">Channels</h2>
          <sg-data-table
            sortable
            caption="Channels"
            [columns]="columns"
            [rows]="rows()"
            [total]="total()"
          />
        </section>
      </div>
    </div>
  `,
})
export class DashboardPage {
  protected readonly options = [
    { months: 3, name: '3 months' },
    { months: 6, name: '6 months' },
    { months: 12, name: '12 months' },
  ];
  protected readonly span = signal(12);
  private cut<T>(values: readonly T[]): T[] {
    return values.slice(-this.span());
  }

  protected readonly months = computed(() => this.cut(MONTHS));
  protected readonly period = computed(() => `${this.months()[0]} to ${this.months().at(-1)}`);

  protected readonly metrics = computed(() => {
    const total = (now: number[], before: number[]) => ({
      value: sum(this.cut(now)),
      change: percentChange(sum(this.cut(now)), sum(this.cut(before))),
      changeFormat: { style: 'unit', unit: 'percent', maximumFractionDigits: 1 } as const,
      changeUnit: '',
      trend: this.cut(now),
    });
    const hours = { style: 'unit', unit: 'hour', maximumFractionDigits: 1 } as const;
    const reply = mean(this.cut(REPLY));
    const happy = mean(this.cut(HAPPY));
    return [
      {
        label: 'Visitors',
        format: {},
        goodWhen: 'up' as const,
        ...total(VISITORS, VISITORS_BEFORE),
      },
      {
        label: 'Sign-ups',
        format: {},
        goodWhen: 'up' as const,
        ...total(SIGN_UPS, SIGN_UPS_BEFORE),
      },
      {
        label: 'Time to first reply',
        value: reply,
        format: hours,
        change: reply - mean(this.cut(REPLY_BEFORE)),
        changeFormat: hours,
        changeUnit: '',
        goodWhen: 'down' as const,
        trend: this.cut(REPLY),
      },
      {
        label: 'Satisfied',
        value: happy,
        format: { style: 'unit', unit: 'percent', maximumFractionDigits: 0 } as const,
        // The change between two percentages is in points, not percent.
        change: happy - mean(this.cut(HAPPY_BEFORE)),
        changeFormat: { maximumFractionDigits: 1 },
        changeUnit: 'pt',
        goodWhen: 'up' as const,
        trend: this.cut(HAPPY),
      },
    ];
  });

  protected readonly visitors = computed(() => [
    { name: 'This year', values: this.cut(VISITORS) },
    { name: 'Last year', values: this.cut(VISITORS_BEFORE), compare: true },
  ]);
  protected readonly requests = computed(() => [
    { name: 'Solved first time', values: this.cut(SOLVED) },
    { name: 'Needed a follow-up', values: this.cut(FOLLOW_UP), compare: true },
  ]);

  protected readonly channelNames = CHANNELS.map((c) => c.name);
  protected readonly channelTotals = computed(() => [
    { name: 'Visitors', values: CHANNELS.map((c) => sum(this.cut(c.visits))) },
  ]);

  protected readonly signUps = computed(() => sum(this.cut(SIGN_UPS)));
  protected readonly goal = computed(() => this.span() * 1000);
  protected readonly goalNote = computed(
    () => `${this.signUps().toLocaleString('en-GB')} of ${this.goal().toLocaleString('en-GB')}`,
  );

  protected readonly columns: TableColumn[] = [
    { key: 'channel', label: 'Channel' },
    { key: 'visits', label: 'Visitors', kind: 'number' },
    { key: 'before', label: 'Last year', kind: 'number' },
    { key: 'change', label: 'Change', kind: 'change' },
    { key: 'trend', label: 'Trend', kind: 'trend' },
  ];
  protected readonly rows = computed<TableRow[]>(() =>
    CHANNELS.map((c) => this.row(c.name, this.cut(c.visits), this.cut(c.before))),
  );
  protected readonly total = computed<TableRow>(() =>
    this.row(
      'All channels',
      this.months().map((_, i) => sum(CHANNELS.map((c) => this.cut(c.visits)[i]))),
      this.months().map((_, i) => sum(CHANNELS.map((c) => this.cut(c.before)[i]))),
    ),
  );
  private row(channel: string, now: number[], before: number[]): TableRow {
    return {
      channel,
      visits: sum(now),
      before: sum(before),
      change: percentChange(sum(now), sum(before)),
      trend: now,
    };
  }
}
