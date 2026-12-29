import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const token = (page: Page, name: string) =>
  page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name);
const code = (page: Page, name: string) => page.getByRole('textbox', { name: `${name}, colour` });
async function edit(page: Page, look = 'theme=market&mode=light') {
  await page.goto(`/foundations?${look}`);
  await page.getByRole('button', { name: 'Edit values' }).click();
}
async function download(page: Page, name: string): Promise<string> {
  await page.getByLabel('Theme name').fill(name);
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download' }).click(),
  ]);
  expect(file.suggestedFilename()).toBe(`${name}.css`);
  return readFileSync(await file.path(), 'utf8');
}

test('a new accent changes the site, brings its related colours, and is remembered', async ({
  page,
}) => {
  await edit(page);
  const hover = await token(page, '--color-accent-hover');
  await code(page, '--color-accent').fill('#1d4ed8');
  await expect.poll(() => token(page, '--color-accent')).toBe('#1d4ed8');
  await expect.poll(() => token(page, '--color-accent-hover')).not.toBe(hover);
  // Near-black no longer reads on the button, so its label turns white.
  await expect.poll(() => token(page, '--color-on-accent')).toBe('#ffffff');

  await page.goto('/interface/buttons');
  await expect(page.locator('.example .button-accent').first()).toHaveCSS(
    'background-color',
    'rgb(29, 78, 216)',
  );
  // Dark has its own colours, and so does every other theme.
  await page.goto('/foundations?theme=market&mode=dark');
  await expect.poll(() => token(page, '--color-accent')).toBe('#f0662a');
  await page.goto('/foundations?theme=terrain&mode=light');
  await expect.poll(() => token(page, '--color-accent')).toBe('#b4572e');
});

test('a colour that is hard to read is pointed out, with one that works', async ({ page }) => {
  await edit(page);
  await expect(page.getByText('hard to read')).toHaveCount(0);
  await code(page, '--color-text-muted').fill('#b0b0a8');
  await expect(page.getByText('1 colour is hard to read')).toBeVisible();
  await page.getByRole('button', { name: /^Use #/ }).click();
  await expect(page.getByText('hard to read')).toHaveCount(0);
  await expect.poll(() => token(page, '--color-text-muted')).not.toBe('#b0b0a8');
});

test('undo, reset and a wrong value', async ({ page }) => {
  await edit(page);
  await code(page, '--color-accent').fill('orange');
  await expect(page.getByText('Use a code like #1a2b3c')).toBeVisible();
  await expect.poll(() => token(page, '--color-accent')).toBe('#e2571b');

  await code(page, '--color-accent').fill('#1d4ed8');
  await page.getByLabel('Button corners').fill('12');
  await expect.poll(() => token(page, '--radius-control')).toBe('12px');
  await expect(page.getByRole('status').getByText('2 changes')).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect.poll(() => token(page, '--radius-control')).toBe('2px');
  await page.getByRole('button', { name: 'Reset Accent' }).first().click();
  await expect.poll(() => token(page, '--color-accent')).toBe('#e2571b');
  await expect(page.getByRole('status').getByText('No changes yet')).toBeVisible();

  await page.getByText('Every motion value').click();
  const ease = page.getByLabel('--ease');
  await ease.fill('url(x)');
  await ease.blur();
  await expect(page.getByText('Not a value this can use')).toBeVisible();
});

test('a font is drawn in itself, tried on the page, and only kept when chosen', async ({
  page,
}) => {
  await edit(page);
  const field = page.getByRole('combobox', { name: 'Heading font' });
  const list = page.getByRole('listbox', { name: 'Heading font' });
  const font = () => page.locator('h1').evaluate((e) => getComputedStyle(e).fontFamily);
  const before = await font();
  await field.click();
  await expect(list.getByRole('option')).toHaveCount(12);
  await expect(list.getByRole('option', { name: 'Nunito' })).toHaveCSS('font-family', /^Nunito/);

  // Opening may scroll the page to fit the list in. After that the field stays put.
  await page.waitForTimeout(700);
  const place = (await field.boundingBox())!.y;
  await page.keyboard.type('news');
  await expect.poll(font).toMatch(/^Newsreader/);
  expect(Math.abs((await field.boundingBox())!.y - place)).toBeLessThan(2);
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  expect(await font()).toBe(before);

  await page.keyboard.press('ArrowDown');
  await page.keyboard.type('fig');
  await page.keyboard.press('Enter');
  await expect.poll(font).toMatch(/^Figtree/);
  await expect(field).toHaveText('Figtree');
  await expect(page.getByRole('status').getByText('1 change')).toBeVisible();
});

test('Done at the top and Done in the bar do the same', async ({ page }) => {
  await edit(page);
  const bar = page.getByRole('region', { name: 'Editing tools' });
  await expect(bar).toBeInViewport();
  await page.locator('main header').getByRole('button', { name: 'Done' }).click();
  await expect(bar).toBeHidden();
  await page.getByRole('button', { name: 'Edit values' }).click();
  await bar.getByRole('button', { name: 'Done' }).click();
  await expect(bar).toBeHidden();
  await expect(page.getByRole('button', { name: 'Edit values' })).toBeFocused();
});

test('a downloaded theme passes the lint, and opens again as it was', async ({ page }) => {
  await edit(page);
  await code(page, '--color-accent').fill('#1d4ed8');
  await page.getByRole('combobox', { name: 'Heading font' }).click();
  await page.getByRole('listbox').getByRole('option', { name: 'Newsreader' }).click();
  await page.getByLabel('Text size').fill('110');
  await page.getByLabel('Space', { exact: true }).fill('120');
  await page.getByRole('button', { name: 'Dark', exact: true }).click();
  // Typing before the box shows the dark value would mix the two.
  await expect(code(page, '--color-bg')).toHaveValue('#141414');
  await code(page, '--color-bg').fill('#101828');
  await expect.poll(() => token(page, '--color-bg')).toBe('#101828');
  const css = await download(page, 'harbour');
  expect(css).toContain("[data-theme='harbour'][data-mode='dark']");
  expect(css).not.toContain("[data-theme='market']");
  expect(css).toContain("font-family: 'Newsreader'");
  expect(css).toContain('--text-body: 1.1rem;');

  const folder = mkdtempSync(join(tmpdir(), 'theme-'));
  try {
    writeFileSync(join(folder, 'harbour.css'), css);
    execFileSync('node', ['tools/lint-tokens.mjs', 'styles/base', '--themes', folder]);
    const args = ['prettier', '--config', '.prettierrc', '--check', join(folder, 'harbour.css')];
    execFileSync('npx', args);
  } finally {
    rmSync(folder, { recursive: true });
  }

  await page.getByRole('button', { name: 'Reset all' }).click();
  await page
    .getByLabel('Theme file')
    .setInputFiles({ name: 'harbour.css', mimeType: 'text/css', buffer: Buffer.from(css) });
  await expect(page.getByText('Opened.')).toBeVisible();
  await expect.poll(() => token(page, '--color-bg')).toBe('#101828');
  expect(await download(page, 'harbour')).toBe(css);
});

test('opening a file that tries to add rules only takes real values', async ({ page }) => {
  await edit(page);
  const file = (text: string) => ({
    name: 'x.css',
    mimeType: 'text/css',
    buffer: Buffer.from(text),
  });
  await page.getByLabel('Theme file').setInputFiles(file('body { color: red }'));
  await expect(page.getByText("That isn't a Style-Guru theme file.")).toBeVisible();
  await page
    .getByLabel('Theme file')
    .setInputFiles(
      file(`[data-theme='x'] { --color-accent: #1d4ed8; --font-text: url(http://a.example/f); }`),
    );
  await expect(page.getByText("Opened. 1 value couldn't be used.")).toBeVisible();
  await expect.poll(() => token(page, '--color-accent')).toBe('#1d4ed8');
  await expect.poll(() => token(page, '--font-text')).toContain('Hanken Grotesk');
});

for (const theme of ['market', 'terrain', 'concrete', 'dieter']) {
  for (const mode of ['light', 'dark']) {
    test(`editing ${theme} in ${mode} is accessible and fits the screen`, async ({ page }) => {
      await edit(page, `theme=${theme}&mode=${mode}`);
      await expect(page.getByText('hard to read')).toHaveCount(0);
      for (const list of await page.locator('.value-list > summary').all()) await list.click();
      await page.waitForTimeout(600);
      await page.getByRole('combobox', { name: 'Text font' }).click();
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(extra).toBeLessThanOrEqual(0);
    });
  }
}
