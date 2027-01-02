import { expect, test } from '@playwright/test';
import { pages } from './pages';

// The narrowest phones in common use. Nothing may make a page scroll sideways.
for (const theme of ['market', 'terrain', 'concrete', 'dieter']) {
  test(`every page fits a 360px phone in ${theme}`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'a phone width');
    test.slow();
    await page.setViewportSize({ width: 360, height: 780 });
    for (const path of pages) {
      await page.goto(`${path}?theme=${theme}&mode=light`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - 360);
      expect.soft(extra, `${path} scrolls sideways`).toBeLessThanOrEqual(0);
    }
  });
}

test('the tooltip and the open mega menu stay in view', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  for (const theme of ['market', 'terrain', 'concrete', 'dieter']) {
    await page.goto(`/interface/menus?theme=${theme}&mode=light`);
    const over = await page.locator('.mega').evaluate((menu) => {
      const box = menu.closest('.example-demo')!.getBoundingClientRect();
      return menu.getBoundingClientRect().bottom - box.bottom;
    });
    expect.soft(over, `mega menu in ${theme}`).toBeLessThanOrEqual(0);
    await page.goto(`/interface/pop-ups?theme=${theme}&mode=light`);
    const sides = await page.locator('.tooltip').evaluate((tip) => {
      const style = getComputedStyle(tip, '::after');
      const left = tip.getBoundingClientRect().left + parseFloat(style.left);
      return { left, right: left + parseFloat(style.width) };
    });
    expect.soft(sides.left, `tooltip in ${theme}`).toBeGreaterThanOrEqual(0);
    expect.soft(sides.right, `tooltip in ${theme}`).toBeLessThanOrEqual(360);
  }
});
