import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';
import {
  BarChart,
  DataTable,
  LineChart,
  Metric,
  percentChange,
  type NumberFormat,
  type TableColumn,
  type TableRow,
} from '../../../angular/charts';
import {
  CHANNELS,
  FOLLOW_UP,
  HAPPY,
  MONTHS,
  REPLY,
  SIGN_UPS,
  SOLVED,
  VISITORS,
  VISITORS_BEFORE,
  sum,
} from '../data/metrics';
import { RouterLink } from '@angular/router';
import { Icon } from '../shared/icon';

const HOURS: NumberFormat = {
  style: 'unit',
  unit: 'hour',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
};
const PERCENT: NumberFormat = { style: 'unit', unit: 'percent' };

/** An example report for one month: the same parts as the dashboard, laid out to print on A4. */
@Component({
  selector: 'sg-report',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BarChart, DataTable, Icon, LineChart, Metric, RouterLink],
  template: `
    <div class="container section">
      <article class="report">
        <header class="report-head">
          <div class="stack">
            <nav class="breadcrumb no-print" aria-label="Breadcrumb">
              <ol>
                <li><a routerLink="/examples">Examples</a></li>
                <li><a aria-current="page">Monthly report</a></li>
              </ol>
            </nav>
            <p class="label muted print-only">Monthly report</p>
            <h1>December 2026</h1>
            <p class="lead">The busiest month so far. Replies slowed a little as requests grew.</p>
          </div>
          <button class="button button-outline no-print" type="button" (click)="print()">
            <sg-icon name="printer" extra="icon-lead" /> Print or save as PDF
          </button>
        </header>

        <section class="metrics" aria-label="Key figures">
          <sg-metric
            label="Visitors"
            [value]="now(visitors)"
            [change]="change(visitors)"
            since="November"
          />
          <sg-metric
            label="Sign-ups"
            [value]="now(signUps)"
            [change]="change(signUps)"
            since="November"
          />
          <sg-metric
            label="Time to first reply"
            [value]="now(reply)"
            [format]="hours"
            [change]="now(reply) - reply[10]"
            [changeFormat]="hours"
            goodWhen="down"
            since="November"
          />
          <sg-metric
            label="Satisfied"
            [value]="now(happy)"
            [format]="percent"
            [change]="now(happy) - happy[10]"
            [changeFormat]="{}"
            changeUnit="pt"
            since="November"
          />
        </section>

        <section class="report-section">
          <sg-line-chart
            [level]="2"
            heading="Visitors stayed ahead of last year all year"
            note="Visitors a month, 2026 and 2025"
            labelName="Month"
            [labels]="months"
            [series]="[
              { name: '2026', values: visitors },
              { name: '2025', values: before, compare: true },
            ]"
          />
        </section>

        <section class="report-pair">
          <sg-bar-chart
            [level]="2"
            across
            values
            highlight="Email"
            heading="Email is now close to Direct"
            note="Visitors in December"
            labelName="Channel"
            [labels]="channelNames"
            [series]="[{ name: 'Visitors', values: channelNow }]"
          />
          <sg-bar-chart
            [level]="2"
            stacked
            heading="Fewer requests need a follow-up"
            note="Requests a month"
            labelName="Month"
            [labels]="months"
            [series]="[
              { name: 'Solved first time', values: solved },
              { name: 'Needed a follow-up', values: followUp, compare: true },
            ]"
          />
        </section>

        <section class="report-section">
          <h2 class="chart-title">Key measures</h2>
          <sg-data-table caption="Key measures" [columns]="columns" [rows]="rows" />
        </section>
        <p class="muted small">These figures are made up, to show the layout.</p>
      </article>
    </div>
  `,
})
export class ReportPage {
  private readonly window = inject(DOCUMENT).defaultView;
  protected readonly months = MONTHS;
  protected readonly visitors = VISITORS;
  protected readonly before = VISITORS_BEFORE;
  protected readonly signUps = SIGN_UPS;
  protected readonly reply = REPLY;
  protected readonly happy = HAPPY;
  protected readonly solved = SOLVED;
  protected readonly followUp = FOLLOW_UP;
  protected readonly hours = HOURS;
  protected readonly percent = PERCENT;
  protected readonly channelNames = CHANNELS.map((c) => c.name);
  protected readonly channelNow = CHANNELS.map((c) => c.visits[11]);

  protected readonly columns: TableColumn[] = [
    { key: 'name', label: 'Measure' },
    { key: 'oct', label: 'October', kind: 'number' },
    { key: 'nov', label: 'November', kind: 'number' },
    { key: 'dec', label: 'December', kind: 'number' },
    { key: 'change', label: 'On November', kind: 'change' },
    { key: 'trend', label: 'This year', kind: 'trend' },
  ];
  protected readonly rows: TableRow[] = [
    this.row('Visitors', VISITORS),
    this.row('Sign-ups', SIGN_UPS),
    this.row(
      'Requests',
      SOLVED.map((v, i) => sum([v, FOLLOW_UP[i]])),
      {},
      'none',
    ),
    this.row('Needed a follow-up', FOLLOW_UP, {}, 'down'),
    this.row('Time to first reply', REPLY, HOURS, 'down'),
    {
      ...this.row('Satisfied', HAPPY, PERCENT),
      change: HAPPY[11] - HAPPY[10],
      changeFormat: {},
      changeUnit: 'pt',
    },
  ];

  private row(
    name: string,
    values: number[],
    format: NumberFormat = {},
    goodWhen: 'up' | 'down' | 'none' = 'up',
  ): TableRow {
    const [oct, nov, dec] = values.slice(-3);
    return {
      name,
      oct,
      nov,
      dec,
      change: percentChange(dec, nov),
      trend: values,
      format,
      goodWhen,
    };
  }
  protected now(values: readonly number[]): number {
    return values[values.length - 1];
  }
  protected change(values: readonly number[]): number | null {
    return percentChange(values[11], values[10]);
  }
  protected print(): void {
    this.window?.print();
  }
}
