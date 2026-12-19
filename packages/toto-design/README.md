# toto-design

Design tokens and UI components of the Toto design system.

## Tokens

The tokens are the only hand-maintained source of the design system. They live in `tokens/` in the [W3C Design Tokens (DTCG)](https://www.designtokens.org/) format, in two layers:

| File | Layer | Rule |
|------|-------|------|
| `tokens/primitives.json` | Raw values: the palette, the scales | Never used by apps or components. |
| `tokens/semantic.json` | Roles: `color.text.secondary`, `spacing.4`, `radius.md`... | Every token is **exactly one reference** to a primitive, like `{color.cyan.800}`. No raw values. |

Supported `$type` values: `color`, `dimension`, `number`, `fontWeight`, `fontFamily`, `shadow`. What a token is used for comes from its top-level group: `color`, `fontFamily`, `fontSize`, `fontWeight`, `lineHeight`, `spacing`, `radius`, `shadow`, `zIndex`, `breakpoint`, `size`. A `shadow` value is a CSS `box-shadow` string, which can embed references (`0 1px 2px {color.black-a50}`). A `fontFamily` value is a list of families.

`npm run build` reads the two files and writes, in `dist/`:

- `styles.css` (`toto-design/styles.css`): one `--tds-*` custom property on `:root` for every **semantic** token, plus the base font on `body`. `color.text.secondary` becomes `--tds-color-text-secondary`.
- `tailwind-preset.js` (`toto-design/tailwind-preset`): the Tailwind 3 preset.
- `tokens/*.json` (`toto-design/tokens/primitives.json`, `.../semantic.json`): a copy of the token files, for agents and the audit.

The build fails, naming the token, on a broken reference, a circular reference, a raw value in `semantic.json`, an unknown `$type`, a duplicate token, or a missing `fontFamily.base`. Never edit the generated files.

The tokens were proposed from the audit of `tome` and approved by the maintainer. [`tokens/tokens-proposal.md`](tokens/tokens-proposal.md) records why each token exists and which inventory values it replaces or drops. Primitives and semantic tokens share one name space, so a name can't be used in both files: numeric primitive scales are named by their pixel value (`spacing.16px`), semantic ones follow Tailwind (`spacing.4`).

## Tailwind 3 preset

```js
// tailwind.config.js
module.exports = {
    presets: [require('toto-design/tailwind-preset')],
    content: ['./app/**/*.{ts,tsx}'],
}
```

The preset **replaces** Tailwind's colors, font sizes, font weights, line heights, spacing, radii, shadows, font families, z-indexes and screens, so `bg-red-500` produces no style. Values are `var(--tds-*)`. Breakpoints are the exception: they are literal values, because media queries cannot use `var()`.

| Semantic group | Utility | Example |
|----------------|---------|---------|
| `color.text.*` | `textColor` | `text-secondary` |
| `color.border.*` | `borderColor` | `border-default` |
| `color.surface.*`, `color.state.*` | `backgroundColor` | `bg-surface-raised`, `bg-state-hover` |

Not exposed in the preset: primitives, `color.feedback.*` and `size.*` (use their CSS variables). Opacity modifiers (`bg-surface-raised/50`) are not supported: the colors are `var()` references, so Tailwind generates no class for them. Tailwind 4 is not supported yet.

## Loading Comfortaa in a Next.js app

The font family token names Comfortaa, and the app loads the font itself. `next/font` gives the font its own generated family name, so point the token at it:

```tsx
// app/layout.tsx
import { Comfortaa } from 'next/font/google'
import 'toto-design/styles.css'
import './globals.css'

const comfortaa = Comfortaa({ subsets: ['latin'], variable: '--font-comfortaa' })

export default function RootLayout({ children }: { children: React.ReactNode }) {

    return (
        <html lang="en">
            <body className={comfortaa.variable}>{children}</body>
        </html>
    )
}
```

```css
/* app/globals.css, after the @tailwind directives */
body {
    --tds-font-family-base: var(--font-comfortaa), sans-serif;
}
```

Both go on `body` so the override wins over the `:root` declaration in `styles.css`, whatever the import order. This is the setup of `apps/ds-site`.
