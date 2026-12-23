# F05 – Buttons and icons

![Status](https://img.shields.io/badge/status-implemented-brightgreen?style=flat-square)

> **Status:** Implemented (#25), `toto-design` 0.3.0. `SelectButton` added in #63. Still to check by hand: side-by-side with `tome`, keyboard and screen reader use (section 6).

## 1. Purpose & Scope
Deliver `Button` and `Icon` in `toto-design`, end-to-end: component, styles from tokens, manifest, site page, `AGENTS.md` entry.

These replace the most duplicated UI in the Toto apps:
- `RoundButton` exists twice: `tome`'s own (used in 14 files) and `toto-react`'s (used in about 18 files in `tome`).
- `TextButton` in `tome`, and shadcn's `button` in `tome`'s `components/ui`.
- `MaskedSvgIcon` in `toto-react`, which `RoundButton` and `TotoList` use for icons, plus the SVG icon components in `tome`.

**Out of scope**:
- Re-exporting these from `toto-react` (F10)
- An icon set. `Icon` renders icons supplied by the app; the icons themselves stay in the apps.
- Car-mode-specific behavior beyond a size (see open questions)

## 2. Key Interfaces

| Interface type | Name | Description |
|----------------|------|-------------|
| Component | `Button` | One button component covering round icon buttons and text buttons. |
| Component | `Icon` | Renders an SVG icon tinted with a token color. |
| Component | `SelectButton` | A small outlined button for picking an option that stays selected (issue #63). |
| Manifests | `Button`, `Icon`, `SelectButton` | |
| Site pages | Button, Icon, SelectButton | Generated (F04 pipeline). |

### Interface: `Button`
**Description:** Covers what the existing buttons do today:
- **Shapes:** round icon-only (today's `RoundButton`) and text / pill (today's `TextButton`), and text with icon.
- **Emphasis variants:** merging `toto-react`'s `primary`, `filled`, `secondary`, `filledSecondary`, `menu` and `tome`'s `dark`, `secondary`, `slim` into one consistent set (the final set is decided while building, from the audit).
- **Sizes:** today `xs`, `s`, `m` and `car`.
- **States:** disabled, loading (shows a spinner, blocks clicks), pressed feedback.
- **Icon input:** a React node, or an SVG path rendered through `Icon`.
- Accessible: a real button element, an accessible label required for icon-only buttons, visible focus.

**Expected Use Case:** Every clickable action in a Toto app. An agent never builds a custom button.

### Interface: `SelectButton`
**Description:** A small outlined button, with an optional icon before a label, for picking an option that then stays selected, such as a repository in a row of recent repositories.
- **Controlled and standalone:** the app owns the selection and passes `selected`. A click only calls `onClick`, also when the button is already selected; the app decides whether that deselects it.
- **One look, two states:** not selected is a transparent background with a thin `border.strong` border; selected is a `surface.highlight` (lime) background with a `border.highlight` border. Label and icon are `text.brand` in both, `font-size.base`, weight `medium`, icon `size.icon-s`, corners `radius.lg`. The border is the same width in both states, so nothing shifts on selection.
- **Accessible:** a real `<button type="button">`. `selected` drives both the look and `aria-pressed`, which is always set (`true` or `false`). Visible focus.
- **No state or hooks:** hover, pressed, focus-visible and disabled are CSS only, so it works in server components like `Button`.
- **Props:** `label` (required), `selected`, `onClick`, `icon`, `disabled`, `aria-label`, `className`.

**Expected Use Case:** A choice that stays selected. `Button` stays the one button for actions.

**Out of scope:** a group component that manages the selection (single choice, arrow-key navigation), icon-only buttons, more sizes, a loading state, re-exporting from `toto-react`.

### Interface: `Icon`
**Description:** Renders an SVG file as a mask, so it takes any token color (as `MaskedSvgIcon` does). Sizes from a token scale. Supports an optional background image with opacity, as `MaskedSvgIcon` does today. Decorative by default; meaningful when given a label.

## 4. Business Logic
- One `Button` component. Shape, emphasis and size are props, not separate components.
- All colors, sizes, radii and shadows from semantic tokens.
- Loading state disables the button and keeps its size stable.
- Icon-only buttons require an accessible label. The manifest says so, and the component warns in development if it's missing.
- The manifest maps old usages to the new props (for example "`RoundButton` with `type="filled"` → `Button` with …"), so agents and people can migrate.

## 5. Technical Decisions

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | One `Button` instead of `RoundButton` + `TextButton` | Fewer components for agents to choose between; the differences are variants. |
| 2 | Keep the mask-based rendering of `MaskedSvgIcon` | Lets any SVG take a token color without editing the SVG. |
| 3 | Real `button` element | Today's `TextButton` is a clickable `div`, which isn't keyboard-accessible. |
| 4 | `SelectButton` is a second button component (issue #63), which refines decision 1. `Button` stays the one button for actions; `SelectButton` is for choices that stay selected. | With a label `Button` is always a bold, round pill with a thick lime border, so a row of options looked like a row of main actions competing with the real one. It also has no selected state: the app swapped `variant` between `primary` and `filled` and set `aria-pressed` by hand, so look and `aria-pressed` could drift apart. A `variant` for this would have meant a different shape, border, weight and radius, which no longer fits "the differences are variants", and apps were being pushed to build their own button. The two manifests say when to use which. |

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| 1 | Every visual variant of the existing `RoundButton`s and `TextButton` can be reproduced with `Button`. | Side-by-side on the site. |
| 2 | Buttons are reachable and usable with the keyboard. | |
| 3 | Manifest includes the mapping from old props to new. | |
| 4 | Site page shows all variants, sizes and states. | |

## 7. Decisions on the open questions (implemented, #25)

Based on a usage count in `tome`: `primary` ~45 uses, `filled` 1, `tome`'s `secondary` 4, `dark` and `slim` 1 each; `toto-react`'s `filledSecondary`, `secondary` and `menu` 0; `TextButton` and shadcn `button` 0.

| # | Question | Decision |
|---|----------|----------|
| 1 | Final emphasis variant set | Three: `primary` (lime outline, default), `filled` (lime fill, also the "on" state of a toggle with `aria-pressed`), `ghost` (no border). The others map to these in the manifest's migration table. |
| 2 | `car` size | Dropped: car mode is no longer needed. Sizes are `s` (16px icon) and `m` (24px icon). `car` and `xs` map to `m` and `s`. |
| 3 | `Button` as a link | Out of scope. `Button` is always a `<button>`. If needed later: an `as` prop taking the app's link component, so `toto-design` doesn't import Next. `SideMenuItem` (F09, #33) already uses this pattern (`href` + `as`); `Button` can follow it. |

## 8. Other decisions made while building

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | Shape follows the content: icon only = round, label = pill. No `shape` prop. | A `shape` prop could contradict the content. |
| 2 | Icon-only buttons require `aria-label` in the props type, with a development warning as a fallback. | The label can't be forgotten in TypeScript, and JS callers still get told. |
| 3 | `Button` takes `icon` as a React node; no `svgIconPath` object. | Composition (`icon={<Icon src=… />}`) keeps one input instead of two. |
| 4 | Pressed, loading, disabled and focus are CSS only. | No state or hooks, so `Button` and `Icon` work in server components. |
| 5 | `ghost` and `primary` use `text.brand` (cyan-950, 4.89:1 on the page), not `tome`'s cyan-600 or lime. | cyan-600 on the cyan page is about 1.3:1 and lime-200 is 2.3:1. `text.subtle` is now cyan-950 too (issue #39); `border.focus` is cyan-950 (4.89:1, needs 3:1). |
| 6 | Disabled uses colors only (no extra opacity); the loading ring is lime. | With both, disabled buttons nearly disappeared and the ring matched the disabled border. |
| 7 | Round buttons show a spinning arc while loading; pills show a pulsing ring. | Rotating a pill-shaped ring would swing it out of the button. |
| 8 | `Icon` takes the current color by default (`color` is a typed text color token). Glyph and background are sibling mask layers. | Inside a `Button` the icon follows the variant and state. A child of the masked glyph would be clipped by its mask. |
| 9 | Manifests take an optional `migration` list (`from`/`to`). | Rendered on the component page and in an `AGENTS.md` section, so people and agents migrate the same way (used by F10). |
| 10 | New tokens: `size.icon-s`, `size.icon-m`, `size.border-thick`, `color.text.subtle`, `color.border.focus`. | Component CSS has no raw colors or sizes. Transition durations, the pressed scale and opacities are plain values: there are no token groups for them. |
| 11 | Issue #46: disabled (and loading) text uses `text.disabled` (cyan-600), not `text.subtle`. Accepted trade-off of #39: primary and ghost both use `text.brand`, so the lime border alone marks primary as the main action. | Disabled text looked like enabled text. Restyling primary is out of scope. |
