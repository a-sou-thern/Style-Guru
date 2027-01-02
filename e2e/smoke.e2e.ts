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
  [
    '/interface',
    { buttons: 4, forms: 10, menus: 4, 'page-links': 4, messages: 4, progress: 3, 'pop-ups': 3 },
  ],
  ['/content', { 'headings-and-cards': 5, 'articles-and-guides': 4, icons: 4 }],
  ['/shop-components', { products: 5, 'bag-and-checkout': 4 }],
  ['/charts', { 'key-figures': 4, trends: 3, comparisons: 4, relationships: 3 }],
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
  await page.goto('/shop-components');
  await page.getByRole('link', { name: 'Checkout steps' }).click();
  await expect(page).toHaveURL(/\/shop-components\/bag-and-checkout#steps$/);
  await expect(page.locator('#steps')).toBeInViewport();
  const header = await page.locator('.site-header').boundingBox();
  await expect
    .poll(async () => (await page.locator('#steps').boundingBox())!.y)
    .toBeGreaterThanOrEqual(header!.height);
});

test('old links to an example still find it', async ({ page }) => {
  for (const [from, to] of [
    ['/components', '/interface'],
    ['/components?theme=dieter#password', '/interface/forms?theme=dieter#password'],
    ['/components#overlays', '/interface/pop-ups#drawer'],
    ['/components#line-chart', '/charts/trends#line-chart'],
    ['/components/forms#search', '/interface/forms#search'],
    ['/components/shop#steps', '/shop-components/bag-and-checkout#steps'],
  ]) {
    await page.goto(from);
    await expect(page).toHaveURL(to);
  }
  await page.goto('/charts/no-such-group');
  await expect(page).toHaveURL('/charts');
});

test('a side navigation opens the section you are in', async ({ page }) => {
  await page.goto('/interface/menus?theme=market&mode=light');
  const nav = page.getByRole('navigation', { name: 'Line example' });
  await expect(nav.getByRole('link', { name: 'This year' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Teams' })).toBeHidden();
  await nav.getByRole('link', { name: 'People' }).click();
  await expect(nav.getByRole('link', { name: 'Teams' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'This year' })).toBeHidden();
});

test('the rail opens for the keyboard, and stays open when asked', async ({ page }) => {
  await page.goto('/interface/menus?theme=market&mode=light');
  const rail = page.getByRole('navigation', { name: 'Rail example' });
  const width = async () => (await rail.boundingBox())!.width;
  const closed = await width();
  expect(closed).toBeLessThan(80);
  await rail.getByRole('link', { name: 'Overview' }).focus();
  await page.keyboard.press('Tab');
  await expect.poll(width).toBeGreaterThan(200);
  await rail.getByRole('button', { name: 'Keep open' }).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(400);
  expect(await width()).toBeGreaterThan(200);
});

test('the skip link goes to the page you are on', async ({ page }) => {
  await page.goto('/interface/forms');
  await page.locator('.skip-link').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await expect(page).toHaveURL(/\/interface\/forms$/);
});

test('search and the bag show only in the example shop', async ({ page }) => {
  await page.goto('/interface');
  await expect(page.locator('.promo-bar')).toHaveCount(0);
  await expect(page.locator('.site-header').getByText('Bag')).toHaveCount(0);
  await page.goto('/shop');
  await expect(page.locator('.promo-bar')).toBeVisible();
  await expect(page.locator('.site-header').getByRole('button', { name: /^Bag/ })).toBeVisible();
});

test('the header fits in the shop just before the menu becomes a drawer', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 });
  await page.goto('/shop?theme=concrete&mode=light');
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(extra).toBeLessThanOrEqual(0);
});

test('a drawer and a dialog open and close', async ({ page }) => {
  await page.goto('/interface/pop-ups');
  for (const [button, name, close] of [
    ['Open drawer', 'Filters', 'Show 24 results'],
    ['Open dialog', 'Remove this item?', 'Keep it'],
  ]) {
    await page.getByRole('button', { name: button }).click();
    await expect(page.getByRole('dialog', { name })).toBeVisible();
    await page.getByRole('button', { name: close }).click();
    await expect(page.getByRole('dialog', { name })).toBeHidden();
  }
});

test('every section uses the same numbered headings', async ({ page }) => {
  const seen = new Set<string>();
  for (const path of ['foundations', 'interface', 'interface/forms', 'charts/trends', 'examples']) {
    await page.goto(`/${path}?theme=market&mode=light`);
    const headings = page.locator('main .stack-loose > .stack-loose > .section-header');
    const markers = await headings.locator('.section-marker').allTextContents();
    // A group's page carries on from its number in the gallery: Forms is 2, so its parts are 2.1...
    const group = path.includes('/') ? page.locator('main header:has(h1) .section-marker') : null;
    const before = group ? `${await group.textContent()}.` : '';
    expect(markers).toEqual(markers.map((_, i) => `${before}${i + 1}`));
    const title = headings.first().locator('.section-title');
    seen.add(await title.evaluate((e) => getComputedStyle(e).font));
  }
  expect(seen.size).toBe(1);

  await page.goto('/content');
  await expect(page.locator('.section-header', { hasText: 'Icons' })).toContainText('3');
  await page.goto('/content/icons');
  await expect(page.locator('.section-marker')).toHaveText(['3', '3.1', '3.2', '3.3', '3.4']);
});

test('a Foundations link stops clear of the header', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the side list is for wide screens');
  await page.goto('/foundations?theme=market&mode=light');
  await page.getByRole('link', { name: 'Motion', exact: true }).click();
  await expect(page).toHaveURL(/\/foundations.*#motion$/);
  const header = await page.locator('.site-header').boundingBox();
  await expect
    .poll(async () => (await page.locator('#motion').boundingBox())!.y)
    .toBeGreaterThanOrEqual(header!.height);
  await expect(page.locator('#motion')).toBeInViewport();
});

test('Icons has every icon in the set, and old links to it still work', async ({ page }) => {
  await page.goto('/foundations#icons');
  await expect(page).toHaveURL(/\/content\/icons/);
  const set = await (await page.request.get('/icons.svg')).text();
  const names = [...set.matchAll(/<symbol[^>]* id="([\w-]+)"/g)].map((m) => m[1]);
  const shown = await page.locator('.icon-grid code').allTextContents();
  expect(shown.sort()).toEqual(names.sort());
});

test('the bag keeps what you added when you follow the breadcrumb', async ({ page }) => {
  await page.goto('/shop/products?theme=market&mode=light');
  await page.locator('.product-card').first().hover();
  await page.locator('.product-card-add').first().click();
  const count = page.locator('.site-header .count');
  await expect(count).toHaveText('3');
  await page.locator('.breadcrumb').getByRole('link', { name: 'Shop' }).click();
  await expect(page).toHaveURL(/\/shop$/);
  await expect(count).toHaveText('3');
});

test('the arrow keys choose a finish, a size and a tab', async ({ page }) => {
  await page.goto('/shop/products/wool-overshirt');
  const finishes = page.getByRole('radiogroup', { name: 'Finish' }).getByRole('radio');
  await finishes.first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(finishes.nth(1)).toBeChecked();
  await expect(finishes.nth(1)).toBeFocused();
  // L is sold out, so the arrows pass over it.
  await page.getByRole('radio', { name: 'M', exact: true }).focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'XL' })).toBeChecked();

  await page.goto('/interface/page-links');
  await page.getByRole('tab', { name: 'Details' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Delivery' })).toBeFocused();
  await expect(page.getByRole('tabpanel')).toHaveText('Arrives in 3 to 5 working days.');
  await page.keyboard.press('End');
  await expect(page.getByRole('tab', { name: 'Reviews' })).toHaveAttribute('aria-selected', 'true');
});
