import { expect, test } from '@playwright/test';

test('the theme switch changes the whole page and is remembered', async ({ page, isMobile }) => {
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'market');
  if (isMobile) await page.getByRole('button', { name: 'Menu' }).click();
  await page.locator('select[aria-label=Theme]:visible').selectOption('Terrain');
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

for (const [path, groups] of [
  ['/components', { actions: 4, forms: 7, shop: 5, navigation: 5, feedback: 5, content: 11 }],
  ['/charts', { numbers: 4, 'over-time': 3, 'side-by-side': 4, 'patterns-and-links': 3 }],
] as const) {
  test(`every example under ${path} has a preview and a place on its group's page`, async ({
    page,
  }) => {
    await page.goto(path);
    const total = Object.values(groups).reduce((a, b) => a + b, 0);
    await expect(page.locator('.preview-card')).toHaveCount(total);
    await expect(page.locator('.preview-inner:empty')).toHaveCount(0);
    for (const [group, count] of Object.entries(groups)) {
      await page.goto(`${path}/${group}`);
      await expect(page.locator('.example')).toHaveCount(count);
      await expect(page.locator('.example-demo:empty')).toHaveCount(0);
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(extra, `${group} scrolls sideways`).toBeLessThanOrEqual(0);
    }
  });
}

test('a preview opens its example, clear of the header', async ({ page }) => {
  await page.goto('/components');
  await page.getByRole('link', { name: 'Checkout steps' }).click();
  await expect(page).toHaveURL(/\/components\/shop#steps$/);
  await expect(page.locator('#steps')).toBeInViewport();
  const header = await page.locator('.site-header').boundingBox();
  await expect
    .poll(async () => (await page.locator('#steps').boundingBox())!.y)
    .toBeGreaterThanOrEqual(header!.height);
});

test('old links to an example still find it', async ({ page }) => {
  await page.goto('/components?theme=dieter#password');
  await expect(page).toHaveURL('/components/forms?theme=dieter#password');
  await page.goto('/components#line-chart');
  await expect(page).toHaveURL('/charts/over-time#line-chart');
  await page.goto('/charts/no-such-group');
  await expect(page).toHaveURL('/charts');
});

test('the skip link goes to the page you are on', async ({ page }) => {
  await page.goto('/components/forms');
  await page.locator('.skip-link').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await expect(page).toHaveURL(/\/components\/forms$/);
});

test('search and the bag show only in the example shop', async ({ page }) => {
  await page.goto('/components');
  await expect(page.locator('.promo-bar')).toHaveCount(0);
  await expect(page.locator('.site-header').getByText('Bag')).toHaveCount(0);
  await page.goto('/shop');
  await expect(page.locator('.promo-bar')).toBeVisible();
  await expect(page.locator('.site-header').getByRole('button', { name: /^Bag/ })).toBeVisible();
});
