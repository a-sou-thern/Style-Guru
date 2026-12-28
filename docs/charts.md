# Charts, metrics and reports

Small Angular components that draw SVG from your data. There is no chart library. They take their
colours, type, corners and motion from the theme.

See them live on the [Components page](../src/app/data/examples.ts) under Charts, and together on
`/dashboard` and `/report` in the showcase.

## Use them in a site

They ship as TypeScript source, so your site compiles them. In `tsconfig.json`, name the path. In
`tsconfig.app.json`, include the source (TypeScript leaves out `node_modules` unless `exclude` is set):

```json
{
  "compilerOptions": {
    "paths": { "style-guru/charts": ["./node_modules/style-guru/angular/charts/index.ts"] }
  }
}
```

```json
{
  "include": ["src/**/*.ts", "node_modules/style-guru/angular/**/*.ts"],
  "exclude": ["src/**/*.spec.ts"]
}
```

```ts
import { LineChart, Metric } from 'style-guru/charts';
```

The styles come with `styles/index.css`, and the icons with `icons.svg`
([using-style-guru.md](using-style-guru.md)). Numbers follow Angular's `LOCALE_ID`.

## Which one to use

| You want to show                        | Use                          | Notes                                               |
| --------------------------------------- | ---------------------------- | --------------------------------------------------- |
| One number that matters                 | `sg-metric`                  | Add the change and a trend if they help             |
| Change over time                        | `sg-line-chart`              | Add `area` for one main series that starts at zero  |
| Amounts side by side                    | `sg-bar-chart`               | Up to about 12 labels                               |
| A ranking, or long names                | `sg-bar-chart across values` | Sort the data first, largest at the top             |
| Parts of a total, over time or by group | `sg-bar-chart stacked`       | Two to four parts. Put the most important one first |
| Progress to one goal                    | `sg-progress-ring`           | For several goals, use bars                         |
| The shape of a trend beside a number    | `sg-sparkline`               | Never on its own                                    |
| Exact numbers, or more than five series | `sg-data-table`              | Can hold changes and sparklines too                 |

Don't use two scales on one chart. Use two charts. Don't use a pie: use bars.

## Sizes

Every type takes `size="s"`, `"m"` (the default) or `"l"`. Charts always fill the width they are given.

| Type          | s                        | m                   | l                   |
| ------------- | ------------------------ | ------------------- | ------------------- |
| Line and bar  | 160px high (`--chart-s`) | 240px (`--chart-m`) | 360px (`--chart-l`) |
| Metric tile   | Large text               | Title text          | Display text        |
| Progress ring | 56px, words at the side  | 104px, words below  | 160px, words below  |
| Sparkline     | 24px high                | 40px                | 64px                |
| Data table    | Tight rows               | Standard rows       | Roomy rows          |

Small suits a side panel, medium a page of several charts, and large the one chart that matters most.

## Colour

1. **One series: the accent.** You don't choose a colour.
2. **Now against before: accent and grey.** Mark the older series, the plan or the average with
   `compare: true`.
3. **One bar that matters: `highlight`.** It keeps the colour and the rest go grey.
4. **Several equals: `--color-chart-1` to `-5`,** in the order of the series. If a filter can hide a
   series, set its `color` so the others don't change.
5. **More than five:** group the smallest as "Other", or use a table.

Green and red mean better and worse, and only in changes. They are never a series colour.

Every theme's five colours stay apart for colour-blind readers and have 3:1 contrast with the page.
`npm run lint:tokens` checks this, so a new theme or a changed colour can't break it.

## Words and numbers

- **Heading:** say the finding when there is one ("Email brings the most sign-ups"). Otherwise name
  the measure.
- **Note:** the unit and the period ("Visitors a month").
- **Format:** `format` takes the options of `Intl.NumberFormat`, such as
  `{ style: 'currency', currency: 'GBP' }`. Axes shorten to 10K by themselves.
- **Good or bad:** a rise counts as good. Set `goodWhen="down"` for costs, waiting times and errors,
  or `"none"` where neither is better.
- **Percentages:** the gap between two percentages is in points. Set `changeUnit="pt"` on a tile, or
  `changeFormat` and `changeUnit` on a table row.
- **Gaps:** use `null` for a missing value, never 0.
- **Scale:** bars always start at zero. A line chart does too unless you add `cropped`. Then say so in
  the note.

## Reading them

This is built in:

- Point, tap, or focus the chart and use the arrow keys, Home and End. Escape closes the tooltip.
- The table button swaps the chart for the same numbers as a table.
- Lines are named at their ends where there is room, so the key isn't needed.
- `loading` dims the old numbers while new ones arrive. With no data, the `empty` text shows.
- Animation stops for people who ask for less motion.

## Dashboards

```html
<div class="metrics">…tiles…</div>
<div class="dashboard">
  <section class="panel-chart is-wide">…</section>
  <section class="panel-chart">…</section>
  <section class="panel-chart is-full">…</section>
</div>
```

Put filters in one row at the top. Everything below follows them.

## Reports

Lay a report out with `.report`, `.report-head`, `.report-section` and `.report-pair`. It prints on A4:

- the site header, footer, buttons and tooltips are left out;
- dark mode prints in the light colours;
- charts are redrawn for the width of the paper, and are not split across pages;
- long tables print every row, with their headings on each page.

Add `.no-print` or `.print-only` to anything else that needs it. `window.print()` also saves a PDF.

## Adding a chart type

Extend `ChartBase` and wrap the drawing in `<sg-chart-frame [chart]="this">`. That gives you the
heading, key, tooltip, keyboard reading, table view, sizes and printing. `line-chart.ts` is the
example to follow. Use the `chart-*` classes for the marks.
