# Using Style-Guru in a site

## 1. Install it

Style-Guru is installed straight from GitHub, pinned to a release tag:

```sh
npm install --save-dev github:a-sou-thern/Style-Guru#v0.1.0
```

The package has no dependencies of its own (the showcase app's packages are all dev dependencies),
so this only adds the `styles/`, the `angular/` chart components, `docs/` and the token lint.

> While Style-Guru is a private repository, the Amplify build needs read access to it. Either make
> the repository public (it holds no secrets), or add a read-only GitHub token to the Amplify app
> and an `.npmrc` that uses it. Making it public is simpler.

## 2. Load one theme and the styles

In `angular.json`, under `build.options.styles`:

```json
"styles": [
  "node_modules/style-guru/styles/themes/market.css",
  "node_modules/style-guru/styles/index.css",
  "src/styles.css"
]
```

Add the icons to `assets` so `icons.svg#bag` works:

```json
{ "glob": "icons.svg", "input": "node_modules/style-guru/styles/icons", "output": "/" }
```

## 3. Choose the theme on `<html>`

```html
<html lang="en" data-theme="market"></html>
```

Add `data-mode="dark"` for dark mode. Any element can carry its own `data-theme`, so a page can show
any number of themes side by side.

## 4. Build with the classes

Every component is plain HTML and CSS classes. The [Interface, Content and Shop pages](../src/app/data/examples.ts)
of the showcase show each one live, with its HTML to copy. Each CSS file in `styles/components/`
starts with a comment that shows its markup.

Charts, metric tiles and data tables are Angular components: see [charts.md](charts.md).

## 5. Keep to the tokens

Run the token lint over your own code, for example in CI:

```sh
npx style-guru-lint src
```

It fails on any colour, font, spacing, type size or animation speed that doesn't come from a token
in `styles/tokens.json`. A line that really needs a literal value can end with the comment
`style-guru-lint-ignore`.

## Adding a theme

The quick way is on the Foundations page: press Edit values, change what you like, then download the
file. Related colours follow the main ones, and it points out any that are hard to read. Your edits
stay in your browser until you download them. Save the file as `styles/themes/<name>.css` and carry on
from step 3. To write one by hand:

1. Copy `styles/themes/market.css` to `styles/themes/<name>.css` and change the selector to
   `[data-theme='<name>']`.
2. Fill in every token, for light and dark. The lint in the next step lists any you missed, and any
   chart colours that are too alike. Keep the dark block inside `@media screen`, so dark pages print light.
3. Run `npm run lint:tokens`. Then check contrast with `npm run test:e2e`, which checks every page in every theme with axe.
4. Add it to `THEMES` in `src/app/shared/theme.ts` so the showcase can switch to it.

## Adding a token

Add it to `styles/tokens.json` first, then to every theme (light and dark). The Foundations page
reads `tokens.json`, so a new colour shows up there by itself.
