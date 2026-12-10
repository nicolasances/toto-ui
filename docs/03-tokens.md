# Design tokens

Tokens are the named values of the design system: colors, font sizes, font weights, spacing, radii, shadows, breakpoints, durations.

## Format
Tokens are stored as JSON in the [W3C Design Tokens (DTCG)](https://www.designtokens.org/) format. It's stack-neutral, so if a non-React product shows up later, the tokens still work.

## Two layers

| Layer | Example | Who uses it |
|-------|---------|-------------|
| **Primitive** | `cyan-800: #155e75` | Only the semantic layer. Never components or apps. |
| **Semantic** | `color-primary: {cyan-800}` | Components, apps, agents. |
  
**Rule:** components and app code only ever reference semantic tokens.

Why: if the brand color changes, you change one primitive or one mapping, not every component. It also leaves room for a theme layer (per-product colors, dark mode) later without touching any components. Theming is not in v1: all products share one look.

## Outputs
A build step turns the JSON into:

1. **`toto-design/styles.css`**: CSS custom properties, prefixed `--tds-`:
   ```css
   :root {
     --tds-color-background: #00acc1;
     --tds-color-primary: #155e75;
     --tds-space-2: 8px;
   }
   ```
2. **`toto-design/tailwind-preset`**: maps Tailwind utilities to the same variables, so `bg-background` becomes `var(--tds-color-background)`. The preset only contains tokens, so app code (and agents) can't pick values outside the system.

Style Dictionary is the likely tool for this build step. Its DTCG support and the Tailwind version to target (3 vs 4) still need checking before we commit.

## Where the first values come from
From the audit of `tome` (see [extraction and audit](04-extraction-audit.md)). `tome` already has a starting point, in `app/globals.css` and `tailwind.config.ts`:

**Semantic color variables** (shadcn-style names), for example:

| Current variable | Value |
|------------------|-------|
| `--background` | `#00acc1` |
| `--card` | `#00dffa` |
| `--primary` | `#155e75` |
| `--primary-foreground` | `#cffafe` |
| `--border` | `#09a6d1` |
| `--muted-foreground` | `rgba(0, 0, 0, 0.5)` |
| `--radius` | `0.5rem` |

Several other variables (`--foreground`, `--secondary`, `--destructive`…) still hold shadcn's default HSL triples (`0 0% 3.9%`), while the Tailwind config uses them as `var(--x)` rather than `hsl(var(--x))`, so they probably don't render as intended. There is also a `.dark` block that nothing uses. The audit should confirm both.

**Primitives** in use: the Tailwind `cyan` scale (declared as `--cyan-50` … `--cyan-950`) and `lime`. Screens use these directly far more than the semantic names (`bg-cyan-800`, `bg-lime-200`, `text-cyan-900`…), so the real semantic roles have to be worked out from usage.

**Typography:** the Comfortaa font, and a custom font-size scale that replaces Tailwind's defaults (`base` is 12px, `xl` is 16px, down to `3xs` at 4px).

**Layout:** `--app-header-height: 56px` and `--app-footer-height: 82px`.

The final names and scale are decided after the audit.
