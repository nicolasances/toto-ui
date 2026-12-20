# Token proposal: toto-design 0.3.0

Written for issue #43, on top of the palette (#40) and the role-based rename (#41). It replaces [`tokens-proposal.md`](tokens-proposal.md) (0.2.0), which stays as the historical record. The token tables below are generated from `primitives.json`, `semantic.json` and `migration.json`, so names and values match the files; the reasons are written by hand.

Unlike 0.2.0, this proposal does not come from an audit inventory. Every value comes from a decision already made in F03 (decisions 15 and 16). No token value or name is decided here.

How to read it:
- **Primitives** are raw values. Apps never use them.
- **Semantic tokens** are what apps and components use, each one a reference to a primitive.
- **Replaces** gives the 0.2.0 / 0.8.x name, from `migration.json`.
- **onSurfaces** lists the surfaces a text, `feedback.*.fg` or `border.focus*` token may be used on. No token declares it yet (issue #42 is closed, but its `$extensions.toto.onSurfaces` is not in the token files), so every such row says "none declared yet". When the tokens declare it, regenerate this column.

## Decisions behind the set

1. **Full ramps.** Cyan, gray, lime, red, amber and green each have all of 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950, built as OKLCH ramps (`scripts/palette`). 0.2.0 had ramps with gaps, filled only where the audit counted usage. `cyan.500` is exactly `#00acc1`, and `color.brand` aliases it.
2. **One alpha scale.** Only black and white have alpha primitives, at 5, 10, 20, 40, 60 and 80%. 0.2.0 had colored alphas (`cyan-700-a20`); every state now takes a step of a ramp or an overlay.
3. **Names by role.** Five groups: `text`, `surface`, `border`, `feedback`, `state`. A role has one name; tokens with the same value in the same role were merged.
4. **Opacity is part of the color**, never a modifier (F03 decision 7).

## 1. Primitive colors

| Primitive | Value | Why it exists |
|---|---|---|
| `color.white` | `#ffffff` | Text on dark surfaces and the base of the white alpha scale. |
| `color.black` | `#000000` | Primary text and the base of the black alpha scale. |
| `color.transparent` | `transparent` | Backs `surface.transparent`. |
| `color.brand` | `{color.cyan.500}` | The brand color, alias of `color.cyan.500`. |
| `color.cyan.50` | `#edfafd` | Step 50 of the brand ramp. |
| `color.cyan.100` | `#d8f4f9` | Step 100 of the brand ramp. |
| `color.cyan.200` | `#b5e7f1` | Step 200 of the brand ramp. |
| `color.cyan.300` | `#87d7e5` | Step 300 of the brand ramp. |
| `color.cyan.400` | `#52c2d4` | Step 400 of the brand ramp. |
| `color.cyan.500` | `#00acc1` | Step 500 of the brand ramp. |
| `color.cyan.600` | `#048d9e` | Step 600 of the brand ramp. |
| `color.cyan.700` | `#006f7d` | Step 700 of the brand ramp. |
| `color.cyan.800` | `#005561` | Step 800 of the brand ramp. |
| `color.cyan.900` | `#003d46` | Step 900 of the brand ramp. |
| `color.cyan.950` | `#00272d` | Step 950 of the brand ramp. |
| `color.gray.50` | `#f6f7f7` | Step 50 of the neutral ramp. |
| `color.gray.100` | `#ebedee` | Step 100 of the neutral ramp. |
| `color.gray.200` | `#d7dcdd` | Step 200 of the neutral ramp. |
| `color.gray.300` | `#bec5c7` | Step 300 of the neutral ramp. |
| `color.gray.400` | `#a4adaf` | Step 400 of the neutral ramp. |
| `color.gray.500` | `#8a9497` | Step 500 of the neutral ramp. |
| `color.gray.600` | `#70797c` | Step 600 of the neutral ramp. |
| `color.gray.700` | `#585f61` | Step 700 of the neutral ramp. |
| `color.gray.800` | `#43494a` | Step 800 of the neutral ramp. |
| `color.gray.900` | `#2f3435` | Step 900 of the neutral ramp. |
| `color.gray.950` | `#1d2021` | Step 950 of the neutral ramp. |
| `color.lime.50` | `#f3fae9` | Step 50 of the highlight ramp. |
| `color.lime.100` | `#e5f3cf` | Step 100 of the highlight ramp. |
| `color.lime.200` | `#cde6a4` | Step 200 of the highlight ramp. |
| `color.lime.300` | `#b0d36d` | Step 300 of the highlight ramp. |
| `color.lime.400` | `#92bd22` | Step 400 of the highlight ramp. |
| `color.lime.500` | `#7ba200` | Step 500 of the highlight ramp. |
| `color.lime.600` | `#648501` | Step 600 of the highlight ramp. |
| `color.lime.700` | `#4e6800` | Step 700 of the highlight ramp. |
| `color.lime.800` | `#3b5000` | Step 800 of the highlight ramp. |
| `color.lime.900` | `#293900` | Step 900 of the highlight ramp. |
| `color.lime.950` | `#182400` | Step 950 of the highlight ramp. |
| `color.red.50` | `#fff4f2` | Step 50 of the danger ramp. |
| `color.red.100` | `#ffe6e3` | Step 100 of the danger ramp. |
| `color.red.200` | `#ffcdc6` | Step 200 of the danger ramp. |
| `color.red.300` | `#ffaba1` | Step 300 of the danger ramp. |
| `color.red.400` | `#ff7f73` | Step 400 of the danger ramp. |
| `color.red.500` | `#f84c45` | Step 500 of the danger ramp. |
| `color.red.600` | `#d42f2d` | Step 600 of the danger ramp. |
| `color.red.700` | `#a92120` | Step 700 of the danger ramp. |
| `color.red.800` | `#821b19` | Step 800 of the danger ramp. |
| `color.red.900` | `#5f1210` | Step 900 of the danger ramp. |
| `color.red.950` | `#3e0707` | Step 950 of the danger ramp. |
| `color.amber.50` | `#fff5e9` | Step 50 of the warning ramp. |
| `color.amber.100` | `#fee9ce` | Step 100 of the warning ramp. |
| `color.amber.200` | `#f9d4a2` | Step 200 of the warning ramp. |
| `color.amber.300` | `#f0b96a` | Step 300 of the warning ramp. |
| `color.amber.400` | `#e19b1d` | Step 400 of the warning ramp. |
| `color.amber.500` | `#c38401` | Step 500 of the warning ramp. |
| `color.amber.600` | `#a06b00` | Step 600 of the warning ramp. |
| `color.amber.700` | `#7e5400` | Step 700 of the warning ramp. |
| `color.amber.800` | `#624000` | Step 800 of the warning ramp. |
| `color.amber.900` | `#472d00` | Step 900 of the warning ramp. |
| `color.amber.950` | `#2e1b00` | Step 950 of the warning ramp. |
| `color.green.50` | `#eefbf0` | Step 50 of the success ramp. |
| `color.green.100` | `#daf5de` | Step 100 of the success ramp. |
| `color.green.200` | `#b7eac0` | Step 200 of the success ramp. |
| `color.green.300` | `#8cd99c` | Step 300 of the success ramp. |
| `color.green.400` | `#5ac577` | Step 400 of the success ramp. |
| `color.green.500` | `#24ae56` | Step 500 of the success ramp. |
| `color.green.600` | `#009041` | Step 600 of the success ramp. |
| `color.green.700` | `#007131` | Step 700 of the success ramp. |
| `color.green.800` | `#005725` | Step 800 of the success ramp. |
| `color.green.900` | `#003f18` | Step 900 of the success ramp. |
| `color.green.950` | `#00280c` | Step 950 of the success ramp. |
| `color.black-a5` | `rgb(0 0 0 / 0.05)` | black at 5%, part of the fixed alpha scale. |
| `color.black-a10` | `rgb(0 0 0 / 0.1)` | black at 10%, part of the fixed alpha scale. |
| `color.black-a20` | `rgb(0 0 0 / 0.2)` | black at 20%, part of the fixed alpha scale. |
| `color.black-a40` | `rgb(0 0 0 / 0.4)` | black at 40%, part of the fixed alpha scale. |
| `color.black-a60` | `rgb(0 0 0 / 0.6)` | black at 60%, part of the fixed alpha scale. |
| `color.black-a80` | `rgb(0 0 0 / 0.8)` | black at 80%, part of the fixed alpha scale. |
| `color.white-a5` | `rgb(255 255 255 / 0.05)` | white at 5%, part of the fixed alpha scale. |
| `color.white-a10` | `rgb(255 255 255 / 0.1)` | white at 10%, part of the fixed alpha scale. |
| `color.white-a20` | `rgb(255 255 255 / 0.2)` | white at 20%, part of the fixed alpha scale. |
| `color.white-a40` | `rgb(255 255 255 / 0.4)` | white at 40%, part of the fixed alpha scale. |
| `color.white-a60` | `rgb(255 255 255 / 0.6)` | white at 60%, part of the fixed alpha scale. |
| `color.white-a80` | `rgb(255 255 255 / 0.8)` | white at 80%, part of the fixed alpha scale. |

## 2. Semantic colors

### `text.*`

| Token | Primitive | Why it exists | Replaces | onSurfaces |
|---|---|---|---|---|
| `color.text.primary` | `color.black` | Body text on the light surfaces: black gives the highest contrast on all of them. | `color.text.default` | none declared yet |
| `color.text.secondary` | `color.black-a80` | Second text level (80% black). The old secondary and muted had the same value, so one role remains. | `color.text.secondary`, `color.text.muted` | none declared yet |
| `color.text.disabled` | `color.cyan.600` | Inactive text. Exempt from 4.5:1 by WCAG 1.4.3 as inactive. | `color.text.disabled` | none declared yet |
| `color.text.brand` | `color.cyan.950` | Text in the darkest brand tone (cyan-950). The old subtle and brand had the same value. | `color.text.brand`, `color.text.subtle`, `color.action.dark` | none declared yet |
| `color.text.accent` | `color.cyan.200` | Light cyan text on dark surfaces such as the sidebar and the accent surface. | `color.text.accent` | none declared yet |
| `color.text.highlight` | `color.lime.200` | Lime text on dark surfaces, for emphasis. | `color.text.highlight` | none declared yet |
| `color.text.on-accent` | `color.white` | White text on every dark surface. Replaces three inverse tokens used for the same purpose. | `color.text.inverse`, `color.text.inverse-muted`, `color.text.on-action` | none declared yet |
| `color.text.danger` | `color.red.950` | Error text on the page background, dark enough to reach 4.5:1. | `color.text.error` | none declared yet |

### `surface.*`

| Token | Primitive | Why it exists | Replaces | onSurfaces |
|---|---|---|---|---|
| `color.surface.page` | `color.brand` | The page background. `color.brand` is the cyan-500 anchor of the ramp. | `color.surface.page` | not applicable |
| `color.surface.raised` | `color.cyan.400` | Cards and panels lifted from the page. | `color.surface.card`, `color.surface.light` | not applicable |
| `color.surface.sunken` | `color.cyan.600` | Inset areas and wells, darker than the page. | `color.surface.subtle` | not applicable |
| `color.surface.overlay` | `color.black-a60` | The scrim behind modals and drawers. | `color.surface.backdrop` | not applicable |
| `color.surface.accent` | `color.cyan.800` | Strong dark fill: primary actions and emphasized blocks. Actions are surfaces, so there is no action group. | `color.surface.translucent`, `color.action.primary` | not applicable |
| `color.surface.sidebar` | `color.cyan.700` | Side menu background (split out of the old subtle surface). | `color.surface.sidebar`, `color.action.secondary` | not applicable |
| `color.surface.highlight` | `color.lime.200` | Lime fill for highlighted items. | `color.surface.highlight` | not applicable |
| `color.surface.transparent` | `color.transparent` | Needed as a token because the preset replaces Tailwind colors, so `bg-transparent` would not exist. | `color.surface.transparent` | not applicable |

### `border.*`

| Token | Primitive | Why it exists | Replaces | onSurfaces |
|---|---|---|---|---|
| `color.border.default` | `color.cyan.300` | The light hairline between areas. | `color.border.light`, `color.border.subtle` | not applicable |
| `color.border.strong` | `color.cyan.600` | A border that must stand out from the background. | `color.border.default`, `color.border.medium` | not applicable |
| `color.border.highlight` | `color.lime.200` | Lime border for highlighted items. | `color.border.highlight` | not applicable |
| `color.border.on-accent` | `color.white-a40` | Border on dark surfaces (white at 40%). | `color.border.inverse` | not applicable |
| `color.border.focus` | `color.cyan.950` | Focus ring on light surfaces. Carries meaning, so 3:1 is the floor. | `color.border.focus` | none declared yet |
| `color.border.focus-on-accent` | `color.white` | Focus ring on dark surfaces such as the sidebar. | `color.border.focus-inverse` | none declared yet |

### `feedback.*`

| Token | Primitive | Why it exists | Replaces | onSurfaces |
|---|---|---|---|---|
| `color.feedback.danger.fg` | `color.red.800` | Text and icon color of errors messages. | new | none declared yet |
| `color.feedback.danger.bg` | `color.red.100` | Background of errors messages. | `color.action.danger` | not applicable |
| `color.feedback.danger.border` | `color.red.800` | Border of errors messages. | `color.status.error`, `color.status.error-strong` | not applicable |
| `color.feedback.success.fg` | `color.green.800` | Text and icon color of confirmations messages. | new | none declared yet |
| `color.feedback.success.bg` | `color.green.100` | Background of confirmations messages. | new | not applicable |
| `color.feedback.success.border` | `color.green.600` | Border of confirmations messages. | `color.status.success` | not applicable |
| `color.feedback.warning.fg` | `color.amber.800` | Text and icon color of cautions messages. | new | none declared yet |
| `color.feedback.warning.bg` | `color.amber.100` | Background of cautions messages. | new | not applicable |
| `color.feedback.warning.border` | `color.amber.600` | Border of cautions messages. | new | not applicable |
| `color.feedback.info.fg` | `color.cyan.900` | Text and icon color of neutral information messages. | new | none declared yet |
| `color.feedback.info.bg` | `color.cyan.100` | Background of neutral information messages. | new | not applicable |
| `color.feedback.info.border` | `color.cyan.800` | Border of neutral information messages. | `color.status.info` | not applicable |

### `state.*`

| Token | Primitive | Why it exists | Replaces | onSurfaces |
|---|---|---|---|---|
| `color.state.hover` | `color.black-a10` | Hover is an overlay (black at 10%), so it works on any light surface. | `color.surface.shade` | not applicable |
| `color.state.pressed` | `color.black-a20` | Pressed overlay (black at 20%), one step above hover. | new | not applicable |
| `color.state.hover-inverse` | `color.white-a20` | Hover overlay on dark surfaces (white at 20%). | `color.surface.glass` | not applicable |

## 3. Dropped color tokens

Old names that no longer exist and what took their place. Old names are written without the `color.` prefix, so they are not read as tokens that exist.

| Old token | Now | Note |
|---|---|---|
| text.default | `color.text.primary` |  |
| text.muted | `color.text.secondary` | Same value as secondary, so the two merged. |
| text.inverse | `color.text.on-accent` |  |
| text.inverse-muted | `color.text.on-accent` | Unused; the muted variant is gone. |
| text.on-action | `color.text.on-accent` | Unused; was cyan-100, now white like all text on dark surfaces. |
| text.subtle | `color.text.brand` | Same value (cyan-950). |
| text.error | `color.text.danger` |  |
| surface.card | `color.surface.raised` |  |
| surface.light | `color.surface.raised` | Unused; was cyan-200. |
| surface.subtle | `color.surface.sunken` | For a hover background use color.state.hover instead. |
| surface.translucent | `color.surface.accent` | It was opaque (cyan-800), not translucent. |
| surface.shade | `color.state.hover` |  |
| surface.glass | `color.state.hover-inverse` | A hover overlay on dark surfaces. |
| surface.backdrop | `color.surface.overlay` |  |
| action.primary | `color.surface.accent` | Actions are surfaces; the Tailwind class bg-action-primary becomes bg-surface-accent. |
| action.secondary | `color.surface.sidebar` | Unused; same value (cyan-700). |
| action.dark | `color.text.brand` | Unused; same value (cyan-950). Use color.surface.accent for a dark fill. |
| action.danger | `color.feedback.danger.bg` |  |
| border.default | `color.border.strong` | The old default was cyan-800; the new default is the light hairline (old border.light). |
| border.medium | `color.border.strong` |  |
| border.light | `color.border.default` |  |
| border.subtle | `color.border.default` | Was cyan-400, now cyan-300. |
| border.inverse | `color.border.on-accent` |  |
| border.focus-inverse | `color.border.focus-on-accent` |  |
| status.error | `color.feedback.danger.border` |  |
| status.error-strong | `color.feedback.danger.border` |  |
| status.success | `color.feedback.success.border` |  |
| status.info | `color.feedback.info.border` |  |

## 4. Other scales

Unchanged since 0.2.0 apart from the additions listed in F03 (layout `size.*`, `contentWidth`, `motion`). The reasons for the 0.2.0 values are in [`tokens-proposal.md`](tokens-proposal.md).

| Group | Semantic tokens | Why |
|---|---|---|
| `fontFamily` | `fontFamily.base` | Comfortaa is the only family of the product. |
| `fontSize` | `fontSize.xs`, `fontSize.sm`, `fontSize.base`, `fontSize.lg`, `fontSize.xl`, `fontSize.2xl`, `fontSize.3xl`, `fontSize.4xl` | Type scale of `tome`; `base` is 12px so its class names migrate unchanged. |
| `fontWeight` | `fontWeight.medium`, `fontWeight.semibold`, `fontWeight.bold` | The three weights in use. |
| `lineHeight` | `lineHeight.none`, `lineHeight.tight`, `lineHeight.snug`, `lineHeight.relaxed` | Four line heights in use. |
| `spacing` | `spacing.0`, `spacing.1`, `spacing.2`, `spacing.3`, `spacing.4`, `spacing.5`, `spacing.6`, `spacing.7`, `spacing.8`, `spacing.10`, `spacing.12`, `spacing.14`, `spacing.16`, `spacing.px`, `spacing.0-5`, `spacing.1-5`, `spacing.2-5`, `spacing.3-5` | Tailwind numbering up to 4rem; the preset replaces the default scale. |
| `radius` | `radius.sm`, `radius.md`, `radius.lg`, `radius.xl`, `radius.2xl`, `radius.3xl`, `radius.full` | Corner radii in use. |
| `shadow` | `shadow.sm`, `shadow.md`, `shadow.lg` | Three elevations; their shadow colors are black alphas. |
| `zIndex` | `zIndex.base`, `zIndex.raised`, `zIndex.raised-2`, `zIndex.sticky`, `zIndex.overlay`, `zIndex.modal` | Named layers so that stacking is not a number race. |
| `breakpoint` | `breakpoint.md`, `breakpoint.lg`, `breakpoint.xl`, `breakpoint.2xl` | Literal values in the preset, as media queries cannot use `var()`. |
| `contentWidth` | `contentWidth.xl`, `contentWidth.2xl` | Width of the main content on large screens. |
| `size` | `size.header-height`, `size.footer-height`, `size.sidebar-width`, `size.bottom-fade-height`, `size.icon-s`, `size.icon-m`, `size.border-thick`, `size.border-thin` | Header, footer and sidebar sizes, icons and border widths. |
| `motion` | `motion.fast`, `motion.medium`, `motion.spin`, `motion.pulse`, `motion.shimmer`, `motion.loader` | Durations of transitions and loops. |

Primitive groups: `fontFamily`, `fontSize`, `fontWeight`, `lineHeight`, `spacing`, `radius`, `shadow`, `zIndex`, `breakpoint`, `contentWidth`, `size`, `duration`. Each semantic token above is one reference to a primitive of the same group.
