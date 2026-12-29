import { expect, test } from '@playwright/test';

test('the theme switch changes the whole page and is remembered', async ({ page }) => {
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'market');
  await page.getByRole('group', { name: 'Theme' }).getByRole('button', { name: 'Terrain' }).click();
  await expect(html).toHaveAttribute('data-theme', 'terrain');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'terrain');
});

test('a product can be added to the bag', async ({ page }) => {
  await page.goto('/shop/products/model-one-radio?theme=market&mode=light');
  await page.locator('main .sticky').getByRole('button', { name: 'Add to bag' }).click();
  await expect(page.getByText('Model One radio added to your bag')).toBeVisible();
});

test('a size must be chosen before a shirt goes in the bag', async ({ page }) => {
  await page.goto('/shop/products/wool-overshirt');
  await expect(page.getByRole('button', { name: 'Choose a size' })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await page.getByRole('radio', { name: 'M', exact: true }).click();
  await expect(
    page.locator('main .sticky').getByRole('button', { name: 'Add to bag' }),
  ).toBeVisible();
});

test('every component example renders', async ({ page }) => {
  for (const [path, count] of [
    ['/components', 37],
    ['/charts', 14],
  ] as const) {
    await page.goto(path);
    await expect(page.locator('.example')).toHaveCount(count);
    await expect(page.locator('.example-demo:empty')).toHaveCount(0);
  }
});
