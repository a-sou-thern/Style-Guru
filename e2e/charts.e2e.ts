import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const LOOK = 'theme=market&mode=light';
// The page each group of charts is on.
const PAGES: Record<string, string[]> = {
  numbers: ['data-table'],
  'over-time': ['line-chart', 'range-band'],
  'side-by-side': ['bar-chart', 'bar-chart-across', 'before-after', 'share-bar'],
  'patterns-and-links': ['heatmap', 'quadrant', 'node-graph'],
};
const open = (page: Page, id: string) => {
  const group = Object.keys(PAGES).find((g) => PAGES[g].includes(id));
  return page.goto(`/charts/${group}?${LOOK}`);
};
const example = (page: Page, id: string) => page.locator(`.example#${id}`);

test('a line chart can be read with the keyboard', async ({ page }) => {
  await open(page, 'line-chart');
  const plot = example(page, 'line-chart').getByRole('slider');
  await plot.focus();
  await expect(plot).toHaveAttribute('aria-valuetext', /^Dec: This year 48,210, Last year 38,900/);
  await plot.press('ArrowLeft');
  await expect(plot).toHaveAttribute('aria-valuetext', /^Nov: /);
  const tip = example(page, 'line-chart').locator('.chart-tooltip');
  await expect(tip).toContainText('42,900');
  await plot.press('Home');
  await expect(tip).toContainText('Jan');
  await plot.press('Escape');
  await expect(tip).toHaveCount(0);
});

test('pointing at a bar shows its value, and leaving hides it', async ({ page, isMobile }) => {
  test.skip(isMobile, 'there is no hover on a phone');
  await open(page, 'bar-chart-across');
  const plot = example(page, 'bar-chart-across').getByRole('slider');
  await plot.hover({ position: { x: 200, y: 8 } });
  const tip = example(page, 'bar-chart-across').locator('.chart-tooltip');
  await expect(tip).toContainText('Email');
  await expect(tip).toContainText('412');
  await page.mouse.move(0, 0);
  await expect(tip).toHaveCount(0);
});

test('tapping a chart shows its values', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'for touch screens');
  await open(page, 'bar-chart');
  await example(page, 'bar-chart').getByRole('slider').tap();
  await expect(example(page, 'bar-chart').locator('.chart-tooltip')).toContainText('Solved');
});

test('a chart swaps to a table with the same numbers', async ({ page }) => {
  await open(page, 'line-chart');
  const chart = example(page, 'line-chart');
  await chart.getByRole('button', { name: /^Table/ }).click();
  await expect(chart.getByRole('row', { name: /^Dec 48,210 38,900 40,000$/ })).toBeVisible();
  const results = await new AxeBuilder({ page }).include('#line-chart').analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
  await chart.getByRole('button', { name: /^Chart/ }).click();
  await expect(chart.getByRole('slider')).toBeVisible();
});

test('a data table sorts, and its total stays last', async ({ page }) => {
  await open(page, 'data-table');
  const table = example(page, 'data-table').getByRole('table');
  const first = table.locator('tbody th').first();
  await table.getByRole('button', { name: 'Channel' }).click();
  await expect(first).toHaveText('Direct');
  await table.getByRole('button', { name: 'Visits' }).click();
  await expect(table.getByRole('columnheader', { name: 'Visits' })).toHaveAttribute(
    'aria-sort',
    'descending',
  );
  await expect(first).toHaveText('Search');
  await table.getByRole('button', { name: 'Visits' }).click();
  await expect(first).toHaveText('Partner sites');
  await expect(table.getByRole('row').last()).toContainText('All channels');
});

test('the arrow keys move over a heatmap, and stop at its edges', async ({ page }) => {
  await open(page, 'heatmap');
  const plot = example(page, 'heatmap').getByRole('slider');
  await plot.focus();
  await expect(plot).toHaveAttribute('aria-valuetext', 'Mon, 8am: Visits 42');
  await plot.press('ArrowLeft');
  await plot.press('ArrowDown');
  await plot.press('ArrowRight');
  await expect(plot).toHaveAttribute('aria-valuetext', 'Tue, 9am: Visits 95');
  await plot.press('End');
  await plot.press('ArrowRight');
  await expect(plot).toHaveAttribute('aria-valuetext', 'Tue, 7pm: Visits 31');
});

test('a forecast is named as one, with its range', async ({ page }) => {
  await open(page, 'range-band');
  const plot = example(page, 'range-band').getByRole('slider');
  await plot.focus();
  await expect(plot).toHaveAttribute(
    'aria-valuetext',
    'Jul: Visitors 35,100, Likely range 35,100 to 35,100',
  );
  await plot.press('End');
  await expect(plot).toHaveAttribute('aria-valuetext', /^Dec \(forecast\): .*37,400 to 50,400$/);
});

test('a quadrant says which corner each item is in', async ({ page }) => {
  await open(page, 'quadrant');
  const plot = example(page, 'quadrant').getByRole('slider');
  await plot.focus();
  await expect(plot).toHaveAttribute('aria-valuetext', /^New icons \(Fill in\)/);
  await plot.press('End');
  await expect(plot).toHaveAttribute('aria-valuetext', 'New app (Plan): Impact 8.4, Effort 9');
});

test('a node graph lights up what a node links to', async ({ page }) => {
  await open(page, 'node-graph');
  const graph = example(page, 'node-graph');
  await graph.getByRole('slider').focus();
  await expect(graph.locator('.chart-tooltip')).toContainText('Website');
  await expect(graph.locator('.chart-link.is-lit')).toHaveCount(5);
});

for (const [id, row] of [
  ['before-after', /^Contact 1\.9 2\.1$/],
  ['share-bar', /^People £88,000 44%$/],
  ['heatmap', /^Sun 7 14 26/],
  ['quadrant', /^New app 8\.4 9 Plan$/],
  ['node-graph', /^Accounts 3 Website, Sign-in, Email$/],
  ['range-band', /^Dec \(forecast\) 43,900 37,400 50,400$/],
] as const) {
  test(`${id} has a table view`, async ({ page }) => {
    await open(page, id);
    await example(page, id)
      .getByRole('button', { name: /^Table/ })
      .click();
    await expect(example(page, id).getByRole('row', { name: row })).toBeVisible();
    const results = await new AxeBuilder({ page }).include(`#${id}`).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
}

test('the dashboard period changes every figure', async ({ page }) => {
  await page.goto(`/dashboard?${LOOK}`);
  const visitors = page.locator('sg-metric').filter({ hasText: 'Visitors' });
  await expect(visitors.locator('.metric-value')).toHaveText('431,310');
  await page.getByRole('button', { name: '3 months' }).click();
  await expect(visitors.locator('.metric-value')).toHaveText('132,710');
  await expect(page.getByRole('row', { name: /^All channels/ })).toContainText('132,710');
  await expect(page.getByRole('slider', { name: /^Visitors/ })).toHaveAttribute(
    'aria-valuemax',
    '3',
  );
});

test('a dark report prints in light colours, without the site around it', async ({ page }) => {
  await page.goto('/report?theme=market&mode=dark');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.site-header')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('color', 'rgb(26, 26, 26)');
});

for (const path of [
  '/charts',
  '/charts/patterns-and-links',
  '/examples',
  '/dashboard',
  '/report',
]) {
  test(`${path} fits the screen without sideways scrolling`, async ({ page }) => {
    for (const theme of ['market', 'terrain', 'concrete', 'dieter']) {
      await page.goto(`${path}?theme=${theme}&mode=light`);
      await expect(page.locator('.chart-svg').first()).toBeVisible();
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(extra, theme).toBeLessThanOrEqual(0);
    }
  });
}
