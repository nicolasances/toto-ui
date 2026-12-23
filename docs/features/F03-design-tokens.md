# F03 – Design tokens

![Status](https://img.shields.io/badge/status-implemented-brightgreen?style=flat-square)

> **Status:** Implemented (#16, #17). `toto-design` builds `styles.css`, the Tailwind 3 preset, a token catalog and a copy of the token JSON from `tokens/*.json`. The `propose-tokens` skill is in place and was updated for the full-ramp, role-based rules (#43). The approved tokens are recorded in [`tokens-proposal-0.3.0.md`](../../packages/toto-design/tokens/tokens-proposal-0.3.0.md) (the 0.2.0 proposal is kept as history), and `ds-site` has a Tokens page at `/tokens`, generated from the catalog.

## 1. Purpose & Scope
Turn the inventory from F02 into the approved design tokens of `toto-design`, and ship them in every form the consumers need:

- for apps: `--tds-*` CSS variables in `toto-design/styles.css`, and a Tailwind preset
- for agents: the tokens JSON inside the npm package
- for people: a Tokens page on the docs site

This covers steps 2 and 3 of the hybrid extraction (agent proposal, user approval) for tokens. See [tokens](../03-tokens.md) and [extraction and audit](../04-extraction-audit.md).

**Out of scope**:
- Components (F04 onwards)
- Theme layer, dark mode (not in v1)
- Chart / data visualization palettes (not in v1)
- Drift detection against the tokens (F11)

## 2. Key Interfaces

| Interface type | Name | Description |
|----------------|------|-------------|
| Claude Code skill | token proposal skill (working name `propose-tokens`) | Reads `inventory.json`, writes a token proposal for the user to review. |
| Proposal file | `tokens-proposal-<version>.md` | The proposal: primitives, semantic mapping, scales, rationale, values dropped or merged. `tokens-proposal.md` (0.2.0) is superseded by `tokens-proposal-0.3.0.md`. |
| Source files | `packages/toto-design/tokens/*.json` | Approved tokens in DTCG format. The only hand-maintained source. |
| Package export | `toto-design/styles.css` | `--tds-*` CSS custom properties on `:root`, plus the base font setup. |
| Package export | `toto-design/tailwind-preset` | Tailwind preset that maps utilities to the `--tds-*` variables. |
| Package files | `tokens/*.json` in the published package | For agents (F12) and the audit (F11). |
| Package file | `tokens/catalog.json` in the published package | Every token with its value, primitive, CSS variable and Tailwind class. Written by the build, read by the Tokens page. |
| Site page | Tokens (`/tokens`) | Swatches and scales, generated from the catalog. |

### Interface: token proposal skill
**Description:** Reads the inventory and proposes: the primitive palette (from the color clusters), the semantic roles and their mapping to primitives, the font-size, spacing, radius and shadow scales, and the font family. For every proposed token it lists the inventory values it replaces, with usage counts. For every inventory value it doesn't keep, it says why (merged into X, used once, broken).

**Expected Use Case:** The maintainer runs it once after the first audit of `tome`, edits the proposal, and accepts it. Accepting writes `tokens/*.json`.

### Interface: Tokens page
**Description:** Shows every semantic color with its primitive and value, the primitive palette, the type scale rendered in the actual font, the spacing, radius and shadow scales, and the token name to use in CSS and in Tailwind for each.

## 4. Business Logic
- Two layers only: primitives and semantic. Components and apps reference semantic tokens only.
- Every semantic token references a primitive. No raw values at the semantic layer.
- CSS variable names are prefixed `--tds-` and derived from the token path (for example `color.primary` → `--tds-color-primary`).
- The Tailwind preset exposes **only** tokens: semantic colors, the font-size scale, spacing, radii, shadows, font family. It replaces Tailwind's default palette and scales instead of extending them, so out-of-system values aren't available. Primitives are not exposed in the preset.
- The proposal works from the inventory, never from raw code: counts and values come from the audit.
- Values the proposal must account for in `tome`: the cyan and lime scales, `#00acc1` background, the shadcn-style roles (`background`, `card`, `primary`, `muted`, `border`…), black at various opacities for text, the custom font-size scale (base 12px), Comfortaa, `--radius`, and header / footer heights.
- The generated CSS, preset and site page are rebuilt from the JSON on every build. They're never edited by hand.

## 5. Technical Decisions

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | DTCG JSON as the only source | Stack-neutral, standard, readable by agents. |
| 2 | Preset replaces Tailwind defaults instead of extending | Agents and developers can't reach for values outside the system. |
| 3 | Primitives not exposed to apps | Enforces "semantic only" without lint rules. |
| 4 | Proposal is a Claude Code skill, approval is the user editing a file | No custom UI needed in v1. |
| 5 | Our own small build script, no Style Dictionary | The rules (semantic tokens are one reference, named errors) and the two outputs are small. `packages/toto-design/scripts/`, run by `npm run build`. |
| 6 | The preset targets Tailwind 3 only | Apps are on 3. Tailwind 4 is a later issue. |
| 7 | Opacity is part of the color, never a modifier | Alpha colors are primitives (`black-a50`) and get a role in the semantic layer (`text.muted`). Colors are `var()` references, so `bg-surface-card/50` generates no class. |
| 8 | Each app loads Comfortaa itself | The token names the font, a library must not load fonts for every app. The Next.js recipe is in the [package README](../../packages/toto-design/README.md). |
| 9 | `color.status.*` and `size.*` are CSS variables only, with no preset utility | Decided with the real tokens: status colors have no utility yet. Breakpoints are literal values in the preset because media queries cannot use `var()`. |
| 10 | Primitive scales are named by pixel value (`spacing.16px`, `radius.9999px`), shadows `elevation-1..3`; semantic scales keep Tailwind / `tome` names (`spacing.4`, `text-base` = 12px) | Primitives and semantic tokens share one name space, and the build refuses duplicates. Keeping `tome`'s class names makes its migration mechanical. |
| 11 | Real tokens (0.2.0): 3 text levels on light surfaces (black 100/70/50%), 2 on dark (white 100/50%); no `size.*` scale beyond header and footer heights; breakpoints `md` and `lg` only | Approved by the maintainer in [`tokens-proposal.md`](../../packages/toto-design/tokens/tokens-proposal.md), which records every inventory value kept, merged or dropped. |
| 12 | The skill lives in `toto-ui/.claude/skills/propose-tokens/`, and the approved proposal (`tokens-proposal.md`) is committed next to the JSON | One repo, no separate skills repo. The proposal keeps the record of every inventory value kept, merged or dropped. |
| 13 | Semantic colors are grouped by use (`text`, `surface`, `action`, `border`, `status`), and each group maps to its own Tailwind utility | `text.muted` → `text-muted`, `border.subtle` → `border-subtle`, `surface.card` → `bg-surface-card`, `action.primary` → `bg-action-primary`. `TailwindPreset.className()` is the only place that decides the class name. |
| 14 | Issue #46 (regressions from #39): new tokens `text.disabled` (cyan-600, colors only, exempt from 4.5:1 by WCAG 1.4.3 as inactive) and `border.focus-inverse` (white, 5.36:1 on `surface.sidebar`); `status.error-strong` is now red-800 (3.04:1 on the page, for non-text) | Each role gets its own token again instead of sharing cyan-950. `text.error` stays red-950 (4.5:1 for text). |
| 14 | The Tokens page reads `tokens/catalog.json`, written by the build | The site never derives a CSS variable or class name itself, so the page cannot drift from the preset. Primitives are listed there but have no names to copy. |
| 15 | Issue #40: the color primitives are OKLCH ramps (`scripts/palette`, 50-950): cyan anchored so that `#00acc1` is exactly `cyan.500` (`color.brand` aliases it), plus gray, lime, red, amber, green. Black and white alpha scales are fixed at 5, 10, 20, 40, 60, 80%; colored alpha primitives and `blue` are gone | Every state now finds its color on a ramp instead of adding a primitive. `status.info` maps to `cyan.800` (no info hue needed), `status.success` to `green.600` (no longer the highlight hue). `surface.subtle`, `surface.translucent` and `border.subtle` are opaque steps (`cyan.600`, `cyan.800`, `cyan.400`). Text secondary and muted are `black-a80`, backdrop `black-a60`, glass `white-a20`. |
| 16 | Issue #41: the semantic color tokens are named by role, in five groups: `text` (primary, secondary, disabled, brand, accent, highlight, on-accent, danger), `surface` (page, raised, sunken, overlay, accent, sidebar, highlight, transparent), `border` (default, strong, highlight, on-accent, focus, focus-on-accent), `feedback.{danger,success,warning,info}.{fg,bg,border}` and `state` (hover, pressed, hover-inverse, overlays from the black and white alpha scales). One breaking release (toto-design 0.9.0, toto-react 3.0.0), no aliases; `tome` is migrated separately. The old to new table is `tokens/migration.json`, printed in `AGENTS.md`. `action.*` is gone (actions are surfaces), `status.*` became `feedback.*`, and tokens with the same value in the same role were merged (`text.muted` into `text.secondary`, `text.subtle` into `text.brand`, `action.primary` and `surface.translucent` into `surface.accent`). The preset exposes `state` as `bg-state-*` and no longer has `action`. | A token is chosen by intent, not by how it looks, and a role has one name. The `feedback` and `state` values are new: no component uses `feedback.*` yet, and hover is now an overlay (`black-a10`) instead of `surface.subtle`. 37 color tokens remain, over the 25-30 aimed for, because `highlight`, `transparent` and the four feedback kinds each need their own. Earlier rows and feature docs name the tokens as they were when written. |
| 17 | Issue #43: the proposal record is `tokens-proposal-0.3.0.md`; `tokens-proposal.md` (0.2.0) stays unchanged except for a note that it is superseded. The `propose-tokens` skill now proposes full 50-950 ramps, black and white alpha scales only, role-based names (`text`, `surface`, `border`, `feedback`, `state`) and `onSurfaces`, and `propose-check` fails a proposal that breaks these rules (`scripts/propose/ProposalRules.ts`) | The 0.2.0 proposal disagreed with the token files, and a new run of the old skill would bring back ramps with gaps, colored alphas and names by appearance. The 0.3.0 tables are generated from the token JSON and `migration.json`. No token declares `onSurfaces` yet, so the proposal says "none declared yet" for each text, `feedback.*.fg` and `border.focus*` token, and the skill must never invent it. |
| 18 | Issue #57: new primitive `color.cyan-sidebar` (`#0499ae`, outside the 50-950 ramp: tome's sidebar tint blended over the page, between `cyan.500` and `cyan.600`) and `color.white-a70`; `surface.sidebar` now points to `cyan-sidebar`; new semantic token `text.on-sidebar-dim` (`white-a70`) for inactive text and icons on the sidebar. The white alpha scale gets a 70% step. | The sidebar is lighter and its inactive items softer, as in tome (F09 decisions 12 and 13). `text.on-sidebar-dim` has no old name, so it is not in `tokens/migration.json`. Contrast is below AA on purpose (F09 decision 13). |
| 19 | Issue #59: new semantic tokens `color.surface.band` (tinted header band of a card) and `color.border.faint` (faint divider in a raised card), both referencing `color.black-a10` | Card style 2 (F07 decisions 10 to 14). Two roles, one value: a band and a divider are not the same intent. Neither has an old name, so neither is in `tokens/migration.json`. |
| 20 | Issue #66: new semantic token `color.surface.field` (`cyan.700`, `#006f7d`): the fill of `SearchInput` (F06 decision 11). The cap of color tokens goes from 41 to 42. | A compact filled field needs its own role. `surface.sunken` (cyan-600) would match the reference image by eye, but white text on it reaches only about 4.0:1; on cyan-700 it reaches about 5.9:1 (checked in the token tests). It has no old name, so it is not in `tokens/migration.json`. |

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| 1 | Every color cluster and scale in the `tome` inventory is either mapped to a token or listed as dropped with a reason. | |
| 2 | `toto-design/styles.css` and the Tailwind preset are generated from the JSON by the build and published. | |
| 3 | An app that imports `styles.css` and uses the preset can style an element with a semantic token class, and it renders with the token's value. | Test in `ds-site`. |
| 4 | A class using a Tailwind default color (for example `bg-red-500`) produces no style with the preset. | |
| 5 | The Tokens page shows every token from the JSON, and updates when the JSON changes. | |
| 6 | The tokens JSON is included in the published package. | |

## 7. Open Questions

| # | Question | Notes |
|---|----------|-------|
| 5 | Where does the `propose-tokens` skill live: in `toto-ui` or in a skills repo? | Resolved (decision 12): in `toto-ui`, `.claude/skills/propose-tokens/`, with its helper checks in `packages/toto-design/scripts/propose/`. |
| 6 | Issue #65: new semantic token `feedback.danger.on-accent` (`red.300`): the error message, invalid border and required marker of a field with `tone="on-dark"` (F06 decision 10). `text.on-sidebar-dim` is reused for the placeholder and helper text there. The cap of color tokens goes from 40 to 41. | The dark red of `feedback.danger.*` cannot be read on a dark background (red-300 is 4.7:1 on `surface.accent`, 7.5:1 on a dark overlay). One token serves text and border, as `feedback.danger.border` already serves both on the light side. It has no old name, so it is not in `tokens/migration.json`. |
