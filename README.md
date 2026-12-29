# Style-Guru

Shared design tokens, themes and components for shop websites, and a showcase site that shows them
all in one place.

Four themes to start:

| Theme        | Character                                                                                                                | Type                                      | Accent                           |
| ------------ | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- | -------------------------------- |
| **Market**   | Braun and Swiss: functional, crisp, near-square corners                                                                  | Hanken Grotesk, IBM Plex Mono for numbers | Braun orange                     |
| **Terrain**  | Natural and calm: sage and forest greens, gentle corners, unhurried motion                                               | Source Sans 3                             | Clay                             |
| **Concrete** | Raw and blunt, brutalist: hard black rules, square corners, abrupt motion                                                | JetBrains Mono                            | Acid yellow (a fill, never text) |
| **Dieter**   | After Dieter Rams and Braun: quiet greys, small firm corners, lower-case labels, mechanical motion, bold geometric icons | Inter                                     | Signal green                     |

All have light and dark modes, and share every component and token: the difference comes only
from the theme file.

## Principles

1. **Less, but better.** Every element has a job.
2. **Space is a material.** One spacing scale (7 steps on an 8px grid) used everywhere.
3. **Swiss grid.** Left-aligned, asymmetric layouts and hairline rules. No centred hero with three
   icon cards.
4. **Honest materials.** Flat surfaces. No gradients or glass. The only shadow is on overlays.
5. **Product first.** Pictures lead and the interface steps back.
6. **Precise details.** Tabular numbers, aligned prices, designed focus, hover, loading and empty
   states.
7. **Simple colour.** Three neutrals and one accent per theme, plus quiet status colours.
8. **Movement with purpose.** Buttons fill and press, icons open out to show their label, all on
   three speeds and one easing curve. Reduced motion is respected.
9. **Small and consistent type.** Six sizes and two weights per theme, one Latin-only variable font
   file per family.

## What's in here

| Path                                                               | What it is                                                                                                                      |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| [`styles/tokens.json`](styles/tokens.json)                         | The token contract: 86 tokens every theme fills in                                                                              |
| [`styles/themes/`](styles/themes/)                                 | `market.css`, `terrain.css`, `concrete.css` and `dieter.css`, light and dark                                                    |
| [`styles/base/`](styles/base/)                                     | Reset, type, layout and accessibility helpers                                                                                   |
| [`styles/components/`](styles/components/)                         | Component styles; each file starts with its markup                                                                              |
| [`styles/index.css`](styles/index.css)                             | Imports base and components (load a theme first)                                                                                |
| [`styles/fonts/`](styles/fonts/), [`styles/icons/`](styles/icons/) | Self-hosted fonts (SIL OFL) and the icon sprite                                                                                 |
| [`styles/scss/`](styles/scss/)                                     | Optional mixins for SCSS sites                                                                                                  |
| [`angular/charts/`](angular/charts/)                               | Angular components for metrics, charts and data tables                                                                          |
| [`docs/charts.md`](docs/charts.md)                                 | Which chart to use, sizes, colour, words, dashboards and printed reports                                                        |
| [`tools/check-chart-colours.mjs`](tools/check-chart-colours.mjs)   | Checks chart colours for colour-blind readers and contrast, in every theme                                                      |
| [`tools/lint-tokens.mjs`](tools/lint-tokens.mjs)                   | Token lint: no colour, font, spacing, size or speed outside the tokens                                                          |
| [`src/`](src/)                                                     | The showcase site (Angular 22): overview, foundations, components, charts, an example dashboard and report, and an example shop |
| [`e2e/`](e2e/)                                                     | Accessibility (axe) and flow tests for every page in every theme and mode                                                       |
| [`docs/using-style-guru.md`](docs/using-style-guru.md)             | How to use it in a site, add a theme or add a token                                                                             |

## Run the showcase

```sh
npm install
npm start            # http://localhost:4200
npm run lint:tokens  # token lint
npm run test:e2e     # accessibility and flow tests
```

The site deploys on AWS Amplify like the other sites: `amplify.yml` builds it, and `customHttp.yml`
adds the security headers. For deep links to work, add the single-page app rewrite in the Amplify
console (**Hosting → Rewrites and redirects**):

```json
[
  {
    "source": "</^[^.]+$|\\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>",
    "status": "200",
    "target": "/index.html",
    "condition": null
  }
]
```

The products, prices and reviews in the example shop are made up, and checkout sends nothing.
