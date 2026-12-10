# Design tokens

Tokens are the named values of the design system: colors, font sizes, font weights, spacing, radii, shadows, breakpoints, durations.

## Format
Tokens are stored as JSON in the [W3C Design Tokens (DTCG)](https://www.designtokens.org/) format. It's stack-neutral, so if a non-React product shows up later, the tokens still work.

## Two layers

| Layer | Example | Who uses it |
|-------|---------|-------------|
| **Primitive** | `teal-500: #00acc1` | Only the semantic layer. Never components or apps. |
| **Semantic** | `color-background: {teal-500}` | Components, apps, agents. |
  
**Rule:** components and app code only ever reference semantic tokens.

Why: if the brand color changes, you change one primitive or one mapping, not every component. It also leaves room for a theme layer (per-product colors, dark mode) later without touching any components. Theming is not in v1: all products share one look.

## Outputs
A build step turns the JSON into:

1. **`toto-ds/styles.css`**: CSS custom properties, prefixed `--tds-`:
   ```css
   :root {
     --tds-color-background: #00acc1;
     --tds-color-accent: #ffeb3b;
     --tds-space-2: 8px;
   }
   ```
2. **`toto-ds/tailwind-preset`**: maps Tailwind utilities to the same variables, so `bg-background` becomes `var(--tds-color-background)`. The preset only contains tokens, so app code (and agents) can't pick values outside the system.

Style Dictionary is the likely tool for this build step. Its DTCG support and the Tailwind version to target (3 vs 4) still need checking before we commit.

## Where the first values come from
From the audit of `toto-reactjs-expenses` (see [extraction and audit](04-extraction-audit.md)). Its five existing CSS variables are a starting point:

| Current variable | Value |
|------------------|-------|
| `--color-background` | `#00acc1` |
| `--color-accent` | `#ffeb3b` |
| `--color-dark-primary` | `#004e6c` |
| `--color-light-primary` | `#5ddef5` |
| `--color-text-light` | `#d0d0d0` |

The final names and scale are decided after the audit.
