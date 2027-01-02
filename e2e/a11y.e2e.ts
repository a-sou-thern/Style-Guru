import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// axe checks every page, in both themes and both modes, against WCAG 2.1 A and AA.
const pages = [
  '/',
  '/foundations',
  '/interface',
  '/interface/buttons',
  '/interface/forms',
  '/interface/menus',
  '/interface/page-links',
  '/interface/messages',
  '/interface/progress',
  '/interface/pop-ups',
  '/content',
  '/content/headings-and-cards',
  '/content/articles-and-guides',
  '/content/icons',
  '/shop-components',
  '/shop-components/products',
  '/shop-components/bag-and-checkout',
  '/charts',
  '/charts/key-figures',
  '/charts/trends',
  '/charts/comparisons',
  '/charts/relationships',
  '/examples',
  '/dashboard',
  '/report',
  '/shop',
  '/shop/products',
  '/shop/products/wool-overshirt',
  '/shop/bag',
  '/shop/checkout',
];
const looks = [
  'theme=market&mode=light',
  'theme=market&mode=dark',
  'theme=terrain&mode=light',
  'theme=terrain&mode=dark',
  'theme=concrete&mode=light',
  'theme=concrete&mode=dark',
  'theme=dieter&mode=light',
  'theme=dieter&mode=dark',
];

for (const path of pages) {
  for (const look of looks) {
    test(`${path} (${look}) has no accessibility problems`, async ({ page }) => {
      await page.goto(`${path}?${look}`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      // The page fades its colours when the theme is applied; axe must not measure mid-fade.
      await page.evaluate(() =>
        Promise.all(
          document
            .getAnimations()
            .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
            .map((a) => a.finished),
        ),
      );
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      const problems = results.violations.flatMap((v) =>
        v.nodes
          .slice(0, 5)
          .map(
            (n) => `${v.id}: ${n.target.join(' ')}: ${n.failureSummary?.split('\n')[1] ?? v.help}`,
          ),
      );
      expect(problems).toEqual([]);
    });
  }
}
