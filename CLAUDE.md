# Style-Guru

Shared tokens, themes and component styles for shop websites, plus an Angular 22 showcase site.
Read README.md for the principles and docs/using-style-guru.md for how sites use it.

## Rules

- Only themes (`styles/themes/*.css`) hold literal colours, fonts and sizes. Everything else uses
  tokens from `styles/tokens.json`. `npm run lint:tokens` enforces it; don't silence it with
  `style-guru-lint-ignore` unless the value is genuinely not a design decision.
- New token: add it to `styles/tokens.json`, then to every theme, light and dark.
- New component: a CSS file in `styles/components/` that starts with a comment showing its markup,
  imported from `styles/index.css`, and an entry in `src/app/data/examples.ts` so it shows in the
  gallery and on its group's page (groups are in `src/app/data/catalogue.ts`). Give it hover, focus, active and
  disabled states, and motion on the shared `--duration-*` and `--ease` tokens.
- Charts, metrics and tables are Angular components in `angular/charts/`; read docs/charts.md before
  using, changing or adding one. They must not import from `src/`.
- Avoid the generic AI-site look: no gradients, glass, glows, emoji, centred hero with three icon
  cards, or shadows outside overlays. Keep copy short; prefer icons that open out to show a label.
- Spacing only from `--space-1` to `--space-7`; type only from the six `--text-*` sizes and the
  `--weight-*` tokens.

## Checks before a PR

```sh
npm run lint:tokens && npm run lint && npm run format:check && npm run build
npm run test:e2e   # axe on every page in every theme and mode, plus the shop flows
```
