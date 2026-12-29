import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  BarChart,
  DataTable,
  LineChart,
  Metric,
  ProgressRing,
  Sparkline,
  percentChange,
  type TableColumn,
  type TableRow,
} from '../../../angular/charts';
import type { ChartDemoName } from '../data/examples';
import {
  CHANNELS,
  FOLLOW_UP,
  MONTHS,
  REPLY,
  SOLVED,
  VISITORS,
  VISITORS_BEFORE,
  sum,
} from '../data/metrics';

/** The live charts on the Components page. The code shown under each one is in data/examples.ts. */
@Component({
  selector: 'sg-chart-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BarChart, DataTable, LineChart, Metric, ProgressRing, Sparkline],
  template: `
    @switch (name()) {
      @case ('metric') {
        <div class="metrics">
          <sg-metric size="s" label="Open requests" [value]="37" [change]="0" since="last week" />
          <sg-metric
            label="Visitors"
            [value]="48210"
            [change]="12.4"
            since="last month"
            [trend]="visitors"
          />
          <sg-metric
            label="Reply time"
            [value]="3.2"
            [format]="{ style: 'unit', unit: 'hour' }"
            [change]="6.7"
            goodWhen="down"
            since="last month"
            [trend]="hours"
          />
        </div>
      }
      @case ('line') {
        <sg-line-chart
          heading="Visitors are ahead of last year"
          note="Visitors a month"
          labelName="Month"
          [labels]="months"
          [reference]="{ name: 'Target', value: 40000 }"
          [series]="[
            { name: 'This year', values: visitors },
            { name: 'Last year', values: before, compare: true },
          ]"
        />
      }
      @case ('line-several') {
        <sg-line-chart
          size="s"
          heading="Visitors by channel"
          note="Visitors a month"
          labelName="Month"
          [labels]="months"
          [series]="channels"
        />
      }
      @case ('bar') {
        <sg-bar-chart
          stacked
          heading="Requests by outcome"
          note="Requests a month"
          labelName="Month"
          [labels]="months"
          [series]="[
            { name: 'Solved first time', values: solved },
            { name: 'Needed a follow-up', values: followUp },
          ]"
        />
      }
      @case ('bar-across') {
        <sg-bar-chart
          across
          values
          size="s"
          highlight="Email"
          heading="Email brings the most sign-ups"
          note="Sign-ups this month"
          labelName="Channel"
          [labels]="['Email', 'Search', 'Direct', 'Social', 'Partner sites']"
          [series]="[{ name: 'Sign-ups', values: [412, 365, 240, 118, 64] }]"
        />
      }
      @case ('ring') {
        <div class="cluster" style="gap: var(--space-5)">
          <sg-progress-ring size="s" label="Profile" note="4 of 5 steps" [value]="4" [max]="5" />
          <sg-progress-ring label="Storage" note="18 of 25 GB" [value]="18" [max]="25" />
          <sg-progress-ring
            size="l"
            label="Yearly goal"
            note="Target by now: 75%"
            [value]="68"
            [target]="75"
          />
        </div>
      }
      @case ('sparkline') {
        <div class="grid grid-dense">
          <sg-sparkline size="s" [values]="visitors" label="Rising over twelve months" />
          <sg-sparkline [values]="visitors" label="Rising over twelve months" />
          <sg-sparkline size="l" [values]="visitors" label="Rising over twelve months" />
        </div>
      }
      @case ('data-table') {
        <sg-data-table
          sortable
          caption="Channels this month"
          [columns]="columns"
          [rows]="rows"
          [total]="total"
        />
      }
    }
  `,
})
export class ChartDemo {
  readonly name = input.required<ChartDemoName>();
  protected readonly months = MONTHS;
  protected readonly visitors = VISITORS;
  protected readonly before = VISITORS_BEFORE;
  protected readonly hours = REPLY;
  protected readonly solved = SOLVED;
  protected readonly followUp = FOLLOW_UP;
  protected readonly channels = CHANNELS.slice(0, 3).map((c) => ({
    name: c.name,
    values: c.visits,
  }));
  protected readonly columns: TableColumn[] = [
    { key: 'channel', label: 'Channel' },
    { key: 'visits', label: 'Visits', kind: 'number' },
    { key: 'change', label: 'On last month', kind: 'change' },
    { key: 'trend', label: 'Twelve months', kind: 'trend' },
  ];
  protected readonly rows: TableRow[] = CHANNELS.map((c) => ({
    channel: c.name,
    visits: c.visits[11],
    change: percentChange(c.visits[11], c.visits[10]),
    trend: c.visits,
  }));
  protected readonly total: TableRow = {
    channel: 'All channels',
    visits: sum(CHANNELS.map((c) => c.visits[11])),
    change: percentChange(VISITORS[11], VISITORS[10]),
  };
}
