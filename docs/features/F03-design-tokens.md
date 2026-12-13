# F03 – Design tokens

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
| Proposal file | `tokens-proposal.md` | The proposal: primitives, semantic mapping, scales, rationale, values dropped or merged. |
| Source files | `packages/toto-design/tokens/*.json` | Approved tokens in DTCG format. The only hand-maintained source. |
| Package export | `toto-design/styles.css` | `--tds-*` CSS custom properties on `:root`, plus the base font setup. |
| Package export | `toto-design/tailwind-preset` | Tailwind preset that maps utilities to the `--tds-*` variables. |
| Package files | `tokens/*.json` in the published package | For agents (F12) and the audit (F11). |
| Site page | Tokens | Swatches and scales, generated from the tokens JSON. |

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
| 9 | `color.status.*` and `size.*` are CSS variables only, with no preset utility yet | The mapping of status colors to utilities is open for the real tokens. Breakpoints are literal values in the preset because media queries cannot use `var()`. |
| 10 | Primitive scales are named by pixel value (`spacing.16px`, `radius.9999px`), shadows `elevation-1..3`; semantic scales keep Tailwind / `tome` names (`spacing.4`, `text-base` = 12px) | Primitives and semantic tokens share one name space, and the build refuses duplicates. Keeping `tome`'s class names makes its migration mechanical. |
| 11 | Real tokens (0.2.0): 3 text levels on light surfaces (black 100/70/50%), 2 on dark (white 100/50%); no `size.*` scale beyond header and footer heights; breakpoints `md` and `lg` only | Approved by the maintainer in [`tokens-proposal.md`](../../packages/toto-design/tokens/tokens-proposal.md), which records every inventory value kept, merged or dropped. |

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
| 5 | Where does the `propose-tokens` skill live: in `toto-ui` or in a skills repo? | Resolved: in `toto-ui`, `.claude/skills/propose-tokens/`, with its helper checks in `packages/toto-design/scripts/propose/`. |
