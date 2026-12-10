# F05 – Buttons and icons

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
| Manifests | `Button`, `Icon` | |
| Site pages | Button, Icon | Generated (F04 pipeline). |

### Interface: `Button`
**Description:** Covers what the existing buttons do today:
- **Shapes:** round icon-only (today's `RoundButton`) and text / pill (today's `TextButton`), and text with icon.
- **Emphasis variants:** merging `toto-react`'s `primary`, `filled`, `secondary`, `filledSecondary`, `menu` and `tome`'s `dark`, `secondary`, `slim` into one consistent set (the final set is decided while building, from the audit).
- **Sizes:** today `xs`, `s`, `m` and `car`.
- **States:** disabled, loading (shows a spinner, blocks clicks), pressed feedback.
- **Icon input:** a React node, or an SVG path rendered through `Icon`.
- Accessible: a real button element, an accessible label required for icon-only buttons, visible focus.

**Expected Use Case:** Every clickable action in a Toto app. An agent never builds a custom button.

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

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| 1 | Every visual variant of the existing `RoundButton`s and `TextButton` can be reproduced with `Button`. | Side-by-side on the site. |
| 2 | Buttons are reachable and usable with the keyboard. | |
| 3 | Manifest includes the mapping from old props to new. | |
| 4 | Site page shows all variants, sizes and states. | |

## 7. Open Questions

| # | Question | Notes |
|---|----------|-------|
| 1 | Final emphasis variant set: how do `toto-react`'s five types and `tome`'s `dark` / `secondary` / `slim` collapse? | Decide from the audit and the site comparison. |
| 2 | Does `car` belong in `toto-design` as a size, or is car mode a `toto-react` concern? | `toto-react` has a car mode context. |
| 3 | Should `Button` also support rendering as a link? | Common need in Next.js apps. |
